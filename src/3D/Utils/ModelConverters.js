import { GameLibCore } from "../../Core/index.js"

class ModelConverters {
  constructor() {
    throw new GameLibCore.Error("Class ModelConverters may not be constructed!");
  }

  static async gltf2gml(blobs) {
    const files = Array.isArray(blobs) ? blobs : [blobs];
    const entries = await Promise.all(files.map(async (file, index) => {
      if (file instanceof ArrayBuffer) return { name: `model-${index}.gltf`, buffer: file };
      if (ArrayBuffer.isView(file)) return { name: `model-${index}.gltf`, buffer: file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) };
      if (file instanceof Blob) return { name: file.name || `model-${index}.gltf`, buffer: await file.arrayBuffer() };
      throw new GameLibCore.Error("gltf2gml expects a Blob, ArrayBuffer, typed-array view, or array of those values.");
    }));
    const fail = message => { throw new GameLibCore.Error(message); };
    const readU32 = (view, offset) => view.getUint32(offset, true);
    let source = entries.find(entry => /\.glb$/i.test(entry.name));
    let json, glbBinary = null;
    if (source) {
      const buffer = source.buffer, view = new DataView(buffer);
      if (view.byteLength < 20 || readU32(view, 0) !== 0x46546c67 || readU32(view, 4) !== 2 || readU32(view, 8) !== view.byteLength) fail("Invalid or unsupported GLB file.");
      let offset = 12;
      while (offset < view.byteLength) {
        if (offset + 8 > view.byteLength) fail("Truncated GLB chunk header.");
        const length = readU32(view, offset), type = readU32(view, offset + 4);
        offset += 8;
        if (offset + length > view.byteLength) fail("GLB chunk extends beyond the file.");
        const chunk = buffer.slice(offset, offset + length);
        if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(chunk).replace(/[\u0000\u0020]+$/g, ""));
        if (type === 0x004e4942 && glbBinary === null) glbBinary = chunk;
        offset += length;
      }
      if (!json) fail("GLB has no JSON chunk.");
    } else {
      source = entries.find(entry => /\.gltf$/i.test(entry.name)) || entries[0];
      if (!source) fail("No glTF input was provided.");
      try { json = JSON.parse(new TextDecoder().decode(source.buffer)); }
      catch { fail("The glTF input is not valid JSON."); }
    }
    if (json.asset?.version?.split(".")[0] !== "2") fail("Only glTF 2.x assets are supported.");

    const decodeDataUri = uri => {
      const comma = uri.indexOf(",");
      if (comma < 0) fail("Malformed data URI in glTF buffer.");
      const metadata = uri.slice(0, comma), payload = uri.slice(comma + 1);
      if (/;base64/i.test(metadata)) {
        const raw = atob(payload), bytes = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
        return bytes.buffer;
      }
      return new TextEncoder().encode(decodeURIComponent(payload)).buffer;
    };
    const buffers = [];
    for (let i = 0; i < (json.buffers || []).length; i++) {
      const definition = json.buffers[i];
      if (definition.uri) {
        if (/^data:/i.test(definition.uri)) buffers.push(decodeDataUri(definition.uri));
        else {
          const wanted = decodeURIComponent(definition.uri.split("/").pop());
          const match = entries.find(entry => entry.name.split("/").pop() === wanted);
          if (!match) fail(`Missing external glTF buffer: ${wanted}`);
          buffers.push(match.buffer);
        }
      } else if (i === 0 && glbBinary) buffers.push(glbBinary);
      else fail(`No data found for glTF buffer ${i}.`);
    }

    const components = { 5120: [1, "getInt8"], 5121: [1, "getUint8"], 5122: [2, "getInt16"], 5123: [2, "getUint16"], 5125: [4, "getUint32"], 5126: [4, "getFloat32"] };
    const itemCounts = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
    const accessor = index => {
      const def = json.accessors?.[index], info = components[def?.componentType], count = itemCounts[def?.type];
      if (!def || !info || !count || def.sparse || def.bufferView === undefined) fail(`Unsupported or invalid glTF accessor ${index}.`);
      const viewDef = json.bufferViews?.[def.bufferView], buffer = buffers[viewDef?.buffer];
      if (!viewDef || !buffer) fail(`Accessor ${index} references missing buffer data.`);
      const [size, getter] = info, itemSize = size * count, stride = viewDef.byteStride || itemSize;
      const start = (viewDef.byteOffset || 0) + (def.byteOffset || 0), end = def.count ? start + (def.count - 1) * stride + itemSize : start;
      if (!Number.isInteger(def.count) || def.count < 0 || stride < itemSize || end > (viewDef.byteOffset || 0) + viewDef.byteLength || end > buffer.byteLength) fail(`Accessor ${index} data is out of bounds.`);
      const data = new DataView(buffer), values = new Array(def.count * count);
      for (let i = 0; i < def.count; i++) for (let c = 0; c < count; c++) {
        let value = data[getter](start + i * stride + c * size, true);
        if (def.normalized && def.componentType !== 5126) value = def.componentType === 5120 ? Math.max(value / 127, -1) : def.componentType === 5121 ? value / 255 : def.componentType === 5122 ? Math.max(value / 32767, -1) : value / 65535;
        values[i * count + c] = value;
      }
      return { values, count: def.count, components: count };
    };
    const identity = () => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
    const multiply = (a,b) => { const out = new Array(16).fill(0); for(let c=0;c<4;c++) for(let r=0;r<4;r++) for(let k=0;k<4;k++) out[c*4+r] += a[k*4+r]*b[c*4+k]; return out; };
    const nodeMatrix = node => {
      if (node.matrix) return node.matrix;
      const [x,y,z,w] = node.rotation || [0,0,0,1], [sx,sy,sz] = node.scale || [1,1,1], [tx,ty,tz] = node.translation || [0,0,0];
      return [(1-2*y*y-2*z*z)*sx,(2*x*y+2*w*z)*sx,(2*x*z-2*w*y)*sx,0,(2*x*y-2*w*z)*sy,(1-2*x*x-2*z*z)*sy,(2*y*z+2*w*x)*sy,0,(2*x*z+2*w*y)*sz,(2*y*z-2*w*x)*sz,(1-2*x*x-2*y*y)*sz,0,tx,ty,tz,1];
    };
    const position = (m,x,y,z) => { const w=m[3]*x+m[7]*y+m[11]*z+m[15]||1; return [(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,(m[2]*x+m[6]*y+m[10]*z+m[14])/w]; };
    const normalTransform = (m,x,y,z) => {
      const a=m[0],b=m[4],c=m[8],d=m[1],e=m[5],f=m[9],g=m[2],h=m[6],i=m[10], A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,det=a*A+b*B+c*C;
      if (Math.abs(det)<1e-12) fail("Cannot convert a mesh with a singular node transform.");
      const q=1/det, nx=(A*x+(c*h-b*i)*y+(b*f-c*e)*z)*q, ny=(B*x+(a*i-c*g)*y+(c*d-a*f)*z)*q, nz=(C*x+(b*g-a*h)*y+(a*e-b*d)*z)*q, len=Math.hypot(nx,ny,nz)||1;
      return [nx/len,ny/len,nz/len];
    };
    const meshes = [], materials = json.materials || [];
    const addMesh = (definition, world, nodeName) => {
      for (let p = 0; p < (definition.primitives || []).length; p++) {
        const primitive = definition.primitives[p];
        if ((primitive.mode ?? 4) !== 4) fail("Only triangle-list glTF primitives are supported.");
        if (primitive.attributes?.POSITION === undefined) fail("Every glTF primitive must have POSITION data.");
        const pos = accessor(primitive.attributes.POSITION);
        if (pos.components !== 3) fail("POSITION must be a VEC3 accessor.");
        const indices = primitive.indices === undefined ? Array.from({length:pos.count},(_,i)=>i) : accessor(primitive.indices).values;
        if (!indices.length || indices.length % 3) continue;
        if (indices.some(index => !Number.isInteger(index) || index < 0 || index >= pos.count)) fail("Primitive has an invalid vertex index.");
        let normals = primitive.attributes.NORMAL === undefined ? new Array(pos.values.length).fill(0) : accessor(primitive.attributes.NORMAL).values;
        if (normals.length !== pos.values.length) fail("NORMAL must match POSITION vertex count.");
        if (primitive.attributes.NORMAL === undefined) for(let j=0;j<indices.length;j+=3) {
          const a=indices[j]*3,b=indices[j+1]*3,c=indices[j+2]*3, ux=pos.values[b]-pos.values[a],uy=pos.values[b+1]-pos.values[a+1],uz=pos.values[b+2]-pos.values[a+2],vx=pos.values[c]-pos.values[a],vy=pos.values[c+1]-pos.values[a+1],vz=pos.values[c+2]-pos.values[a+2], n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];
          for(const k of [a,b,c]) { normals[k]+=n[0]; normals[k+1]+=n[1]; normals[k+2]+=n[2]; }
        }
        const tex = primitive.attributes.TEXCOORD_0 === undefined ? { values:new Array(pos.count*2).fill(0), count:pos.count, components:2 } : accessor(primitive.attributes.TEXCOORD_0);
        if (tex.components !== 2 || tex.count !== pos.count) fail("TEXCOORD_0 must be a VEC2 matching POSITION.");
        const positions=[], transformedNormals=[];
        for(let i=0;i<pos.values.length;i+=3) positions.push(...position(world,pos.values[i],pos.values[i+1],pos.values[i+2]));
        for(let i=0;i<normals.length;i+=3) transformedNormals.push(...normalTransform(world,normals[i],normals[i+1],normals[i+2]));
        const material = materials[primitive.material] || {}, color = material.pbrMetallicRoughness?.baseColorFactor || [1,1,1,1];
        const name = definition.name || nodeName || `mesh_${meshes.length}`;
        meshes.push({ name: definition.primitives.length > 1 ? `${name}_${p}` : name, positions, normals:transformedNormals, uv:tex.values, indices, color });
      }
    };
    const nodes = json.nodes || [], visited = new Set();
    const visit = (nodeIndex,parent) => {
      if (visited.has(nodeIndex)) fail("glTF node graph contains a cycle or repeated node instance.");
      const node=nodes[nodeIndex]; if(!node) fail(`Missing glTF node ${nodeIndex}.`);
      visited.add(nodeIndex);
      const world=multiply(parent,nodeMatrix(node));
      if(node.mesh!==undefined) { const mesh=json.meshes?.[node.mesh]; if(!mesh) fail(`Node references missing mesh ${node.mesh}.`); addMesh(mesh,world,node.name); }
      for(const child of node.children || []) visit(child,world);
      visited.delete(nodeIndex);
    };
    if(nodes.length) {
      const scene=(json.scenes || [])[json.scene ?? 0];
      if(scene) for(const root of scene.nodes || []) visit(root,identity());
      else if(!(json.scenes || []).length) for(let i=0;i<nodes.length;i++) if(!nodes.some(node=>(node.children||[]).includes(i))) visit(i,identity());
    } else for(const mesh of json.meshes || []) addMesh(mesh,identity(),mesh.name);
    if(!meshes.length) fail("No supported triangle meshes found in the glTF asset.");

    const encoder=new TextEncoder(), encoded=meshes.map(mesh=>({mesh,name:encoder.encode(mesh.name),vertices:mesh.positions.length/3,indices:mesh.indices.length}));
    if(encoded.length>65535 || encoded.some(item=>item.name.length>65535 || item.vertices>0xffffffff || item.indices>0xffffffff)) fail("Model exceeds GML1 format limits.");
    const total=8+encoded.reduce((size,item)=>size+2+item.name.length+8+16+(item.vertices*8+item.indices)*4,0);
    if(!Number.isSafeInteger(total)) fail("Output model is too large.");
    const output=new ArrayBuffer(total), view=new DataView(output), bytes=new Uint8Array(output);
    bytes.set(encoder.encode("GML1")); view.setUint16(4,1,true); view.setUint16(6,encoded.length,true);
    let offset=8;
    const put16=value=>{view.setUint16(offset,value,true);offset+=2;}, put32=value=>{view.setUint32(offset,value,true);offset+=4;}, putFloats=values=>{for(const value of values){if(!Number.isFinite(value))fail("Model contains a non-finite numeric value.");view.setFloat32(offset,value,true);offset+=4;}};
    for(const {mesh,name,vertices,indices} of encoded) {
      put16(name.length); bytes.set(name,offset); offset+=name.length; put32(vertices); put32(indices);
      putFloats(mesh.color.length===4?mesh.color:[1,1,1,1]); putFloats(mesh.positions); putFloats(mesh.normals); putFloats(mesh.uv);
      for(const index of mesh.indices) put32(index);
    }
    return new Blob([output], { type: "application/octet-stream" });
  }
}

export { ModelConverters }
