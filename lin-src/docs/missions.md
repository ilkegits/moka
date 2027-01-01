# Missions, phone, chases, deliveries, films and basketball

## The red box, and eating
- `91-redbox.js` is one story in four parts, told over three street phones. ilkem wants missions that pull you in, the way GTA 2 did (feeling only, nothing copied): somebody unknown calls, every part has one thing to DO (follow, race, find, chase), every part turns out differently from what you were told, and the last choice is the player's and has a result that stays (`Q.bx.end`: both, home, sold). New missions should do the same, not only "go there and say this".
- `Q.bx.s` is the step (`RB`), `Q.bx.on` whether the arrow follows the story. Small jobs and the Go buttons of the levels switch it off, the Go button of the red box switches it on. What moves (`S.tail`, `S.race`, `S.flee`) starts again from the last step after a reload.
- During a race the arrow stays away until the last 9 seconds: the place is in what the voice says. After a lost race there are 10 more seconds. While looking for the man there is no arrow at all.
- The five people of the story (`BX_LOOKS`) stand far outside the town when they are not needed. The unknown caller has the baker's voice, only deeper: that is the clue.
- `92-eat.js`: the Eat, Drink or Open button at the bottom, and "Eat it now" on the card after buying. What a mission still needs is never offered (`promised`: `has` and `need` of a step, or `keep` when the step only looks at it). Eating makes you 14% faster for a minute (`S.full`).

## The kite on the roof, floors and films
- `96-kite.js` is the one mission that goes upstairs (ilkem, 30 December 2026: one longer mission with a film, to see how it looks): borrow a ladder, climb two floors of the bazaar behind Yu Garden, walk the roof ridge.
- `S.up` is the floor, `S.ky` the height. The south side of the bazaar has real rooms upstairs (`deep` in `hall`, 37): open from the railing to the back wall, with a way through all three houses. He walks there like in the street (`KT_FLOOR`, tables in `UP_TABLES`).
- The roof has the height of the real tiles (`ktRoofAt`), he can go anywhere on it, and past the eaves he falls (`ktFeet`): onto a lower roof or into the street, then "Ouch!" and up again. Nothing is lost.
- Narrow places (`narrow` in 42: the upper floors and the roof of the bazaar) keep the lens near him however far the player zoomed out; outside them his own view is back. When the lens is outside the railing, what hangs between it and Lin is not drawn.
- What he carries is in his hand for 4 seconds, then in his bag (`stepHand` in 92). The red box stays in his arms. Test: `node tests/hand.mjs`.
- A film is a list of shots for `ktFilm` (camera, end camera, sentence, what moves), with Skip. Films are drawn with about 1.8 times as many pixel rows as play, on real time; keep moving shots slow (7 s). Test: `node tests/kite.mjs`.
- No shop leaves you stuck: `lend` in 88 pays for what a mission needs. Test: `node tests/lend.mjs`.

## Lin's phone
- `93-phone.js` is the phone itself: messages, contacts and calls. The button stands in the row at the bottom, with a number for what is new; P opens it. Nobody starts to talk by himself: a call rings, and the player answers with a tap (or lets it be, then it rings again later).
- Everybody you have talked to is a contact (`metBy`), and you can call and just chat. While you are on the phone `S.call` is set: the camera looks at Lin, the other voice goes through the telephone filter (`onPhone`), except for whoever stands next to him (`S.call.here`).
- The faces and photos are pictures of the town itself, drawn once more from another place (`shoot`). `only` = who may be in it.
- `94-calls.js` has the three stories that start on the phone. `Q.ph.wn`, `Q.ph.ph`, `Q.ph.kai` are their steps, `Q.ph.on` says which of them the arrow follows, `wne`, `phe`, `kaie` how they ended. Messages about the ending come later (`later`).
  - The wrong number (from level 2): a boy describes what he sees; he is Grandma's grandson and doesn't want to go home.
  - Somebody is watching you (after The red box): photos of you, a place to recognise, and Granny Li's daughter. She is the unknown woman from the end of The red box.
  - She looks at her watch (from level 5): flowers for Meimei's birthday, which is not her birthday.
- There is no arrow where the clue is in what somebody says; it comes after a lost try or after a good minute (`helped`). A clock (`S.clock`) only runs while you walk. When it is over the same person calls again and you get more time.
- Whoever comes with you walks in your footsteps (`S.mate`, `stepMate`).
- A new story: add it to `STORY`, its texts to `phText`, who calls to `due`, and its talks to `phTalk` and `dialStory`.

## What pulls you back in (ilkem, 29 December 2026: "make it hella addictive", then "all" eight ideas)
- `95-heat.js`, guards after you: a bike in a garden (after the first, explained fine), running into three people in a minute, a taxi not paid. They see you or not (`sees`); out of sight for some seconds, other clothes or a door nobody saw you take ends it (`gotAway`). A second guard comes from the front. When one gets you, you talk: every good answer makes the fine smaller (`FINES`), an excuse from last time makes it no better (`Q.exc`). Lin runs a little faster than they do, a bike much faster.
- `96-courier.js`, deliveries: the order is only spoken (and in the phone). Shop, place, colour of the clothes. Each in a row pays more (`CR_PAY`), one mistake or too late loses the pot, after each one you take it or go on. The clock is worked out from the real way. Shops where bikes are not allowed can't be in `CR_SHOPS`.
- `97-wants.js`, dear things and haggling: scooter, flat on the Bund, golden shirt (`SELL`). Something kind, then ask, then walk away once. Asking too often or a silly price twice closes the shop until the next day. The door without a name in the old lane opens for the word of the day (`PASS`), which two people whisper at the bazaar at night.
- `98-twin.js`: "Don't go home tonight" (from level 3, rings only at night, three endings), and the first minute of a new game (`opening`): a man pushes the red box into Lin's hands and you run. Old saves never see it. Whoever stands near the camera in a scene must be in `inScene`, otherwise the talk camera hides them.
- People remember: lie to the baker and everything costs 2 more until you say sorry (`Q.lied`), the next taxi wants the old fare first (`Q.debt`), Xiaoyu tells you where the guards are unless you were mean to her (`Q.mean`).
- Never add anything that punishes a missed day.
- Tests without a browser: `tests/` (see `tests/sim.mjs`): the whole game runs in Node with a fast clock, only the drawing is left out. `node tests/build.mjs`, then `node tests/heat.mjs` and so on.

## The school run (ilkem, 31 December 2026: missions from daily life; picked this one of six)
- `39-suzhou-school.js` is the ordinary part of Suzhou, behind the big canal: a market street, flats round a yard, a primary school. Three lanes from the quay (x -47, 0, 47) and two cross streets, so everything is a loop. The town now ends at z 425; the picture of the town for the camera (42), the map of the ways (44), the light (41) and `CITY` (86-suzhou-train) all have to be big enough.
- `96-school.js` is the mission: Yun is late, Lin takes her son Lele to school, waits until four, finds him, brings him home. `Q.sc.s` is the step (`SC`). It rings nine seconds after he first arrives, or starts from Missions. Whoever starts another mission leaves this one; it goes on where it was.
- Lele is the companion of the phone stories (`S.mate`). He asks "why?" by himself on the way (`SC_WHY`); nobody has to answer. He stops twice: at the buns, and before the gate, because his homework is at home. Both ways through are fine.
- At four all children wear the same uniform, and there is no arrow: the teacher says that he swapped bags, so his is blue. After 50 seconds the arrow helps.
- The end: the homework is a drawing with Lin in it (`scDrawing`, drawn by code), and a last choice that stays (`Q.sc.end`).
- Who has somebody with him is not chased by guards for bumping into people (95).
- Test: `node tests/school.mjs home` and `node tests/school.mjs school`.

## The basketball court
- Running has its own eight drawings (`walkFrames(8, 1)`, FRAMES 8 to 15): `S.gait` picks them above about 3.4 m a second, walkers moved faster than 2.6 by `strideTo` (guards, a thief) use them too. A finger 2 cm from where it came down is a full run.
- `95-hoops.js`: walk onto the court in Pudong and the ball rolls to Lin; a tap that does not slide (or the space bar) shoots at the hoop he looks at. The ball really flies, and rim, board, floor and fence push it. What goes in depends on the distance and on standing still: 1.5 m always, 3 m about 9 in 10, 5 m half, 8 m a quarter (`letGo`, `off`).
