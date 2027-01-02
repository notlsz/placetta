/* Every component's own stylesheet, in the order the app has always applied them: src/main.tsx loads this list, then the
   passes that must come after (polish95 on). The app's code arrives in parts (src/cloud/Root.tsx draws sign-in, the
   rest follows), and a sheet that arrived with a later part would land after those passes and win over them. A new
   component's sheet goes here too; `npm run test:startup` fails when one is missing. */
import "./recall-metrics.css";
import "./bot.css";
import "./approved.css";
import "./settings.css";
import "./review.css";
import "./suggest.css";
import "./ode.css";
import "./trust.css";
import "./found.css";
import "./replicate.css";
import "./firstrun.css";
import "./report.css";
import "./corrections.css";
import "./start.css";
import "./ledger.css";
import "./network.css";
import "./controls.css";
import "./voice.css";
import "./improve.css";
import "./agent-memory.css";
import "./filled.css";
import "./panel-clean.css";
import "./tasks-panel.css";
import "./leads.css";
import "./road/road.css";
import "./travel/getting.css";
