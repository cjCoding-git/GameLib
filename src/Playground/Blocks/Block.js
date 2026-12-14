class Block {
  static uid(prefix = "blk") {
    return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
  }

  constructor(config = {}) {
    this.id = config.id || Block.uid(config.kind === "swallow" ? "sw" : config.kind === "reroute" ? "rr" : "blk");
    this.typeId = config.typeId || config.kind || "custom";
    this.kind = config.kind || "standard"; // "standard" | "swallow" | "reroute"
    this.title = config.title || "Block";
    this.category = config.category || "General";
    this.headerColor = config.headerColor || null;
    this.headerTextColor = config.headerTextColor || null;
    this.x = typeof config.x === "number" ? config.x : 40;
    this.y = typeof config.y === "number" ? config.y : 40;
    this.undeletable = Boolean(config.undeletable);
    this.pinType = config.pinType || "any"; // Used by reroute waypoints
    this.data = config.data ? structuredClone(config.data) : {};

    this.inputs = (config.inputs || []).map((pin) => ({
      id: pin.id || Block.uid("in"),
      label: pin.label ?? "",
      type: pin.type || "any",
      literal: pin.literal,
      editable: pin.editable !== false,
      innerNodeId: pin.innerNodeId || null,
      innerPinId: pin.innerPinId || null
    }));

    this.outputs = (config.outputs || []).map((pin) => ({
      id: pin.id || Block.uid("out"),
      label: pin.label ?? "",
      type: pin.type || "any",
      innerNodeId: pin.innerNodeId || null,
      innerPinId: pin.innerPinId || null
    }));

    if (this.kind === "swallow") {
      const rawSub = config.subGraph || { nodes: [], links: [] };
      this.boundaryInPos = {
        x: typeof config.boundaryInPos?.x === "number" ? config.boundaryInPos.x : 20,
        y: typeof config.boundaryInPos?.y === "number" ? config.boundaryInPos.y : 36
      };
      this.boundaryOutPos = {
        x: typeof config.boundaryOutPos?.x === "number" ? config.boundaryOutPos.x : 710,
        y: typeof config.boundaryOutPos?.y === "number" ? config.boundaryOutPos.y : 36
      };
      this.subGraph = {
        nodes: (rawSub.nodes || []).map((n) => (n instanceof Block ? n : new Block(n))),
        links: (rawSub.links || []).map((l) => ({ ...l }))
      };

      // Migrate any legacy implicit innerNodeId/innerPinId bindings into explicit subGraph.links
      this.inputs.forEach((mIn) => {
        if (mIn.innerNodeId && mIn.innerPinId) {
          const exists = this.subGraph.links.some(
            (l) => l.fromNode === "__boundary_in__" && l.fromPin === mIn.id
          );
          if (!exists) {
            this.subGraph.links.push({
              id: Block.uid("sl"),
              fromNode: "__boundary_in__",
              fromPin: mIn.id,
              toNode: mIn.innerNodeId,
              toPin: mIn.innerPinId,
              type: mIn.type || "any"
            });
          }
        }
      });

      this.outputs.forEach((mOut) => {
        if (mOut.innerNodeId && mOut.innerPinId) {
          const exists = this.subGraph.links.some(
            (l) => l.toNode === "__boundary_out__" && l.toPin === mOut.id
          );
          if (!exists) {
            this.subGraph.links.push({
              id: Block.uid("sl"),
              fromNode: mOut.innerNodeId,
              fromPin: mOut.innerPinId,
              toNode: "__boundary_out__",
              toPin: mOut.id,
              type: mOut.type || "any"
            });
          }
        }
      });
    } else {
      this.boundaryInPos = null;
      this.boundaryOutPos = null;
      this.subGraph = null;
    }
  }

  getInput(pinId) {
    return this.inputs.find((p) => p.id === pinId) || null;
  }

  getOutput(pinId) {
    return this.outputs.find((p) => p.id === pinId) || null;
  }

  toJSON() {
    return {
      id: this.id,
      typeId: this.typeId,
      kind: this.kind,
      title: this.title,
      category: this.category,
      headerColor: this.headerColor,
      headerTextColor: this.headerTextColor,
      x: this.x,
      y: this.y,
      undeletable: this.undeletable,
      pinType: this.pinType,
      data: structuredClone(this.data),
      inputs: this.inputs.map((p) => ({ ...p })),
      outputs: this.outputs.map((p) => ({ ...p })),
      boundaryInPos: this.boundaryInPos ? { ...this.boundaryInPos } : null,
      boundaryOutPos: this.boundaryOutPos ? { ...this.boundaryOutPos } : null,
      subGraph: this.subGraph
        ? {
            nodes: this.subGraph.nodes.map((n) => n.toJSON()),
            links: this.subGraph.links.map((l) => ({ ...l }))
          }
        : null
    };
  }

  static fromJSON(json) {
    return new Block(json);
  }
}

export { Block };
