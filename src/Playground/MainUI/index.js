// First time user opens the playground, IntroPage is shown and then they click launch app and it will move to start page, and IntoPage will not be shown again for the rest of the day.
import { IntroPage } from "./IntroPage.js"
import { StartPage } from "./StartPage.js"
import { ProjectWizard } from "./ProjectWizard.js"
class MainUI {
  constructor() {}
  static IntoPage = IntoPage;
  static StartPage = StartPage;
  static ProjectWizard = ProjectWizard;
}
export { MainUI }
