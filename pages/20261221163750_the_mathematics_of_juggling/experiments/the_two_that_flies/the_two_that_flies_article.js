import {schedule,changes} from "../../../shared/holding/atlas.mjs";
import {court,timeline} from "../../../shared/holding/court.mjs";
import {experiment,get,text,say} from "../../../shared/holding/reader.mjs";

let held,moving;
const reset=timeline(tick=>{
  get("held").innerHTML=court(held,tick);
  get("moving").innerHTML=court(moving,tick);
});
experiment(({word})=>{
  held=schedule(word,5);
  moving=schedule(word,5,"moving");
  text("find", (word+word[0]).includes("12") ?
    say("A two follows a one.","После единицы идёт двойка.","Ykköstä seuraa kakkonen.") :
    say("No 12 in the loop.","В цикле нет пары 12.","Kierrossa ei ole paria 12."));
  text("heldSteps",changes(held).length);
  text("movingSteps",changes(moving).length);
  reset(held.duration);
});
