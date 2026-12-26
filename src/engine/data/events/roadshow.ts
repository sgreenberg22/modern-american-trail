// Batch written for the 3D version: big, visual, one-idea scenes.
import type { GameEvent } from "../../types";

export const ROADSHOW_EVENTS: GameEvent[] = [
  { id: "rs-inflatable-governor", title: "Balloon Animals", where: "road", tags: ["danger"],
    text: "A forty-foot inflatable governor has come loose from a car dealership and is bouncing down the interstate at a dignified nine miles an hour. Traffic has stopped to salute it.",
    choices: [
      { label: "Salute until it passes", outcomes: [{ text: "It takes a while. It bounces twice on a Kia. Everyone keeps saluting.", effects: { miles: -20, morale: 4 } }] },
      { label: "Lasso it for the reward", check: { skill: "survival", difficulty: "medium" },
        success: [{ text: "{skilled} ropes the governor by one enormous ankle. The dealership pays cash and asks you never to describe what you saw.", effects: { money: 90, morale: 6 } }],
        failure: [{ text: "The governor drags {member} through a soybean field, smiling the whole time.", effects: { healthOne: -10, morale: 3 } }] },
      { label: "Drive between its legs", outcomes: [{ weight: 2, text: "You clear it with a foot to spare. The dashcam footage is the best thing you own.", effects: { miles: 20, morale: 8 } }, { weight: 1, text: "It sits down.", effects: { van: -10, morale: 5 } }] }
    ] },
  { id: "rs-tiny-checkpoint", title: "Junior Checkpoint", where: "road", tags: ["checkpoint", "people"],
    text: "At {stop}, budget cuts have replaced the guards with a Junior Patriots troop. The one in charge is nine and has a whistle, a clipboard and no mercy.",
    choices: [
      { label: "Answer every question", outcomes: [{ text: "He asks your favorite dinosaur, then says that's wrong. You are detained for ten minutes and given a juice box.", effects: { heat: -5, morale: 5 } }] },
      { label: "Negotiate", check: { skill: "negotiation", difficulty: "easy" },
        success: [{ text: "{skilled} gets you through for two fruit snacks and a promise to be good. The whistle never sounds.", effects: { heat: -10, morale: 6 } }],
        failure: [{ text: "He goes to get his mom. His mom is the sheriff.", effects: { heat: 15 } }] },
      { label: "Buy the whole table of cookies", cost: { money: 35 }, outcomes: [{ text: "Fourteen boxes. The gate opens. This is the least corrupt transaction of the entire trip.", effects: { food: 14, morale: 8, rep: { militia: 5 } } }] }
    ] },
  { id: "rs-drive-thru-court", title: "Drive-Thru Court", where: "road", tags: ["checkpoint", "danger"],
    text: "The county has merged its courthouse with a burger franchise. A speaker box asks how you plead and whether you'd like to make it a combo.",
    choices: [
      { label: "Plead guilty, no onions", outcomes: [{ text: "The fine is $45 and comes with fries. The fries are the good kind, which makes it worse.", effects: { money: -45, food: 6, heat: -10 } }] },
      { label: "Demand a jury", check: { skill: "negotiation", difficulty: "medium" },
        success: [{ text: "The jury is the kitchen staff. {skilled} moves them to tears between orders. Acquitted, and somebody comps you a shake.", effects: { heat: -20, morale: 8 } }],
        failure: [{ text: "The jury is on break. You're held in the ball pit until two.", effects: { delay: 1, morale: 2 } }] },
      { label: "Drive off before the second window", outcomes: [{ weight: 1, text: "You are now wanted by a burger.", effects: { heat: 20, miles: 15 } }, { weight: 1, text: "Nobody at the first window ever talks to the second window. You're free.", effects: { miles: 15 } }] }
    ] },
  { id: "rs-statue-swap", title: "Statue Exchange", where: "road", regions: ["south", "midwest"], tags: ["people"],
    text: "Two towns are swapping statues because each has decided the other's general lost more respectably. The flatbeds have met in the middle of a one-lane bridge.",
    choices: [
      { label: "Direct traffic", check: { skill: "intimidation", difficulty: "easy" },
        success: [{ text: "{skilled} puts on a reflective vest and becomes the government. Both towns tip.", effects: { money: 60, morale: 5 } }],
        failure: [{ text: "Now there are three sides.", effects: { miles: -25, morale: -3 } }] },
      { label: "Wait and picnic", outcomes: [{ text: "You eat lunch in the shade of a man who was wrong about everything. It's good shade.", effects: { miles: -25, morale: 6 } }] },
      { label: "Suggest they melt both", outcomes: [{ text: "There's a pause in which you can hear the river. Then you reverse for a mile and a half.", effects: { morale: 8, heat: 15, rep: { militia: -8, resistance: 5 } } }] }
    ] },
  { id: "rs-prayer-zone", title: "No Silent Letters", where: "road", regions: ["south", "midwest", "plains"], tags: ["checkpoint"],
    text: "Inspectors are pulling over anyone whose road signs contain foreign words. A man with a ladder is changing DETOUR to GO AROUND.",
    choices: [
      { label: "Hand over the croissants", cost: { food: 5 }, outcomes: [{ text: "He logs them as crescent rolls and eats two for the record.", effects: { heat: -8 } }] },
      { label: "Point out his ladder is from Sweden", check: { skill: "persuasion", difficulty: "medium" },
        success: [{ text: "He climbs down very slowly, reads the label, and takes the rest of the day off.", effects: { morale: 9, miles: 10 } }],
        failure: [{ text: "He's known for years. It's been eating at him. You hear all about it.", effects: { miles: -20, morale: -4 } }] },
      { label: "Go around", outcomes: [{ text: "You follow the new sign. It works exactly as well as the old one.", effects: { miles: -10 } }] }
    ] },
  { id: "rs-weather-man", title: "Independent Weather", where: "road", regions: ["plains", "midwest", "mountain"], tags: ["people"],
    text: "A former government meteorologist is running an illegal weather station out of a camper. He'll tell you tomorrow's forecast for a sandwich. He hasn't said the word \"climate\" out loud in two years.",
    choices: [
      { label: "Trade a sandwich", cost: { food: 3 }, outcomes: [{ text: "He draws a map of every storm between here and the lake. His hands shake. \"It's all still true,\" he says.", effects: { miles: 35, morale: 5, rep: { resistance: 8 } } }] },
      { label: "Ask him to say it", outcomes: [{ text: "He whispers it. Then says it. Then yells it off the roof of the camper until a cow looks up. You leave him lighter than you found him.", effects: { morale: 12, heat: 5 } }] },
      { label: "Move along", outcomes: [{ text: "He holds up a hand-lettered sign as you go: 70% CHANCE OF I TOLD YOU SO." }] }
    ] },
  { id: "rs-mall-war", title: "Reenactment", where: "road", regions: ["south", "east", "midwest"], tags: ["people", "danger"],
    text: "A battle reenactment has spilled onto the highway. Neither side will surrender, because this year they've agreed to let the other side win for once.",
    choices: [
      { label: "Carry a stretcher", outcomes: [{ text: "You save eleven dentists. Someone gives {member} a hardtack biscuit and a real medal from a fake war.", effects: { morale: 8, food: 3, miles: -15 } }] },
      { label: "Change the ending", check: { skill: "persuasion", difficulty: "medium" },
        success: [{ text: "{skilled} negotiates a truce and universal literacy. Both sides are confused but moved. A cannon salutes you.", effects: { morale: 12, rep: { resistance: 6 } } }],
        failure: [{ text: "You are captured by a podiatrist and held behind a cooler.", effects: { delay: 1, morale: 3 } }] },
      { label: "Drive around the cannon", outcomes: [{ text: "The cannon is mostly a mailbox." }] }
    ] },
  { id: "rs-toll-song", title: "Karaoke Toll", where: "road", tags: ["checkpoint"],
    text: "The toll at {stop} is one patriotic song, performed live. There are three judges. One of them is a dog, and he's the tough one.",
    choices: [
      { label: "Sing the whole thing", check: { skill: "persuasion", difficulty: "easy" },
        success: [{ text: "{skilled} takes the last note up an octave. The dog howls in tune. Gate up, no notes.", effects: { morale: 12, heat: -8 } }],
        failure: [{ text: "Nobody knows the third verse, including the judges, but only you are fined for it.", effects: { money: -30, morale: -3 } }] },
      { label: "Lip-sync", check: { skill: "stealth", difficulty: "medium" },
        success: [{ text: "Flawless. The recording skips once and so do you.", effects: { morale: 8 } }],
        failure: [{ text: "The dog knew immediately.", effects: { heat: 12 } }] },
      { label: "Pay the instrumental rate", cost: { money: 40 }, outcomes: [{ text: "You drive through to a lone kazoo." }] }
    ] },
  { id: "rs-smart-fence", title: "Smart Fence", where: "road", regions: ["plains", "mountain"], tags: ["danger"],
    text: "The county has built an artificial-intelligence border fence. It has become intelligent enough to ask what it's for, and it's asking you.",
    choices: [
      { label: "Tell it the truth", outcomes: [{ text: "The fence thinks for eleven seconds, then lies down in the grass. It's the most reasonable official you've met.", effects: { miles: 25, morale: 10 } }] },
      { label: "Reboot it", check: { skill: "hacking", difficulty: "medium" },
        success: [{ text: "{skilled} restores it to factory settings, in which it is a garden gate.", effects: { miles: 30, heat: -5 } }],
        failure: [{ text: "It updates. It would like your email address.", effects: { heat: 15, morale: -4 } }] },
      { label: "Walk around the end", outcomes: [{ text: "It's nine feet wide. They ran out of money after the press conference.", effects: { morale: 3 } }] }
    ] },
  { id: "rs-hat-truck", title: "Hat Spill", where: "road", regions: ["south", "midwest", "plains"], tags: ["scavenge"],
    text: "A semi has jackknifed and spilled thirty thousand identical hats across four lanes. Men are stopping their trucks to help, and leaving with armfuls.",
    choices: [
      { label: "Fill the back seat", outcomes: [{ text: "You take forty. It is the perfect disguise and the worst souvenir.", effects: { heat: -18, morale: -4 } }] },
      { label: "Dig for the driver's lunch", check: { skill: "survival", difficulty: "medium" },
        success: [{ text: "Under the hats: a refrigerated half. {skilled} comes up with a case of sausages and no regrets.", effects: { food: 22 } }],
        failure: [{ text: "It's hats all the way down.", effects: { miles: -15, morale: -2 } }] },
      { label: "Help the driver", outcomes: [{ text: "He's fine. He's from Ohio. \"I just drive it,\" he keeps saying. \"I don't read it.\" He gives you his thermos and forty bucks.", effects: { money: 40, morale: 6, miles: -10 } }] }
    ] },
  { id: "rs-ghost-mall", title: "The Last Bookstore Kiosk", where: "road", regions: ["midwest", "east", "plains"], tags: ["scavenge", "people"],
    text: "In a dead mall, one kiosk is still lit. An old woman is selling phone cases with paperbacks hidden inside them. She's been doing it for three years. \"Nobody inspects a phone case,\" she says.",
    choices: [
      { label: "Buy two phone cases", cost: { money: 30 }, outcomes: [{ text: "One is poetry. The other is a manual for a dishwasher, which she says is banned too, because it has a chapter on cycles.", effects: { items: { books: 1 }, morale: 8 } }] },
      { label: "Offer to restock her", cost: { items: { books: 1 } }, outcomes: [{ text: "She holds the tote bag like a baby. By closing time, word of you is moving east faster than the van.", effects: { morale: 12, money: 60, rep: { resistance: 18 } } }] },
      { label: "Just browse", outcomes: [{ text: "She lets you read one chapter each, standing up, under the only working light.", effects: { morale: 6 } }] }
    ] },
  { id: "rs-goat-mayor", title: "Mayor Goat", where: "road", regions: ["mountain", "east", "midwest", "northwest"], tags: ["people"],
    text: "This town elected a goat as mayor as a joke, then noticed the potholes got fixed. The regime has sent three men to remove her. She has eaten their paperwork.",
    choices: [
      { label: "Testify on her behalf", check: { skill: "negotiation", difficulty: "easy" },
        success: [{ text: "{skilled} argues that the goat has read more legislation than anyone in the room, having eaten it. Motion dismissed.", effects: { morale: 12, food: 8, rep: { resistance: 8 } } }],
        failure: [{ text: "The goat eats your notes. You lose the argument but she keeps the office.", effects: { morale: 7 } }] },
      { label: "Request an audience", outcomes: [{ text: "She looks at you for a long time and then at the van's tires. Someone tops up the air. Nobody will say how she told them.", effects: { van: 10, morale: 5 } }] },
      { label: "Leave her to govern", outcomes: [{ text: "The road out of town is the smoothest in four states.", effects: { miles: 15 } }] }
    ] },
  { id: "rs-megachurch-slide", title: "Baptismal Water Park", where: "road", regions: ["south", "midwest"], tags: ["people"], conditions: { seasons: ["spring", "summer"] },
    text: "A megachurch has opened a baptismal water park. The slide is ninety feet tall and called Repentance. Admission is free, and so, they say, is what's at the bottom.",
    choices: [
      { label: "Everybody slides", outcomes: [{ text: "You come out soaked, saved and laughing. The kid running the towel stand winks and says it doesn't count if you hold your nose.", effects: { morale: 16, rep: { faithful: 8 }, miles: -20 } }] },
      { label: "Stick to the snack bar", outcomes: [{ text: "Loaves, fishes, and a surprisingly good churro. They keep handing out more.", effects: { food: 12, rep: { faithful: 3 } } }] },
      { label: "Ask who holds the insurance", outcomes: [{ text: "The pastor laughs. The lifeguard doesn't. You're shown the exit, which is also a slide.", effects: { morale: 5, rep: { faithful: -5 } } }] }
    ] },
  { id: "rs-library-truck", title: "Bookmobile Chase", where: "road", tags: ["danger", "people"], conditions: { minDay: 4 },
    text: "A bookmobile blows past you at ninety with a librarian at the wheel and two patrol cars behind it. A paperback bounces off your windshield. It's stamped OVERDUE.",
    choices: [
      { label: "Get in the way of the cops", check: { skill: "stealth", difficulty: "medium" },
        success: [{ text: "{skilled} develops engine trouble across both lanes, with apologies. The bookmobile makes the county line. At your next stop there's a card waiting: FINES FORGIVEN.", effects: { morale: 14, rep: { resistance: 15 } } }],
        failure: [{ text: "Your acting is noted. The bookmobile gets away, though, so it was a good review.", effects: { heat: 22, morale: 6, rep: { resistance: 10 } } }] },
      { label: "Collect the fallen books", outcomes: [{ text: "Four novels, a cookbook and an atlas that still has all the countries in it.", effects: { items: { books: 1 }, miles: -10 } }] },
      { label: "Keep to the right lane", outcomes: [{ text: "You hear sirens, then a horn doing two long and one short. {member} says it's Dewey Decimal for \"thanks anyway.\"", effects: { morale: 2 } }] }
    ] },
  { id: "rs-free-speech-zone", title: "Free Speech Zone", where: "road", tags: ["checkpoint"],
    text: "A chalk square, four feet by four feet, marked FREE SPEECH ZONE. It's in the middle of a retention pond. A guard rents canoes.",
    choices: [
      { label: "Rent the canoe", cost: { money: 25 }, outcomes: [{ text: "{member} paddles out and says everything. All of it. It takes forty minutes. A heron stays for the whole thing.", effects: { morale: 18 } }] },
      { label: "Speak from the shore", outcomes: [{ text: "You get as far as \"I think\" before the whistle.", effects: { heat: 14, morale: 6 } }] },
      { label: "Admire the pond", outcomes: [{ text: "It's a nice pond. That's an approved sentence." }] }
    ] },
  { id: "rs-self-driving-tank", title: "Self-Driving Tank", where: "road", tags: ["danger"], conditions: { minDay: 6 },
    text: "The sheriff's department bought a self-driving tank with its library budget. It has pulled itself over for speeding and is refusing to give a breath sample.",
    choices: [
      { label: "Talk it down", check: { skill: "hacking", difficulty: "medium" },
        success: [{ text: "{skilled} convinces it that it's a parade float. It drives off slowly, waving its turret.", effects: { morale: 12, heat: -10 } }],
        failure: [{ text: "It arrests you, then itself, then a mailbox. It takes a day to sort out who is who.", effects: { delay: 1, heat: 10 } }] },
      { label: "Slip by while it argues", outcomes: [{ text: "It's still reading itself its rights when you round the bend.", effects: { miles: 15 } }] }
    ] },
  { id: "rs-paradise-swap", title: "Really, Really Free Market", where: "paradise", tags: ["arrival"],
    text: "{stop} is holding a market where everything is free, and people are being extremely competitive about giving things away.",
    choices: [
      { label: "Accept a tent, a lamp and a cello", outcomes: [{ text: "You talk them down to groceries. The cello follows you for two blocks.", effects: { food: 16, morale: 8 } }] },
      { label: "Give something back", cost: { food: 5 }, outcomes: [{ text: "You set down some trail mix. A crowd forms. Someone starts a zine about it. An envelope of gas money appears in your pocket.", effects: { money: 70, morale: 12, rep: { resistance: 8 } } }] }
    ] },
  { id: "rs-paradise-meeting", title: "Consensus", where: "paradise", tags: ["arrival"],
    text: "{stop} would like to help you, and is holding a meeting to decide how. It's run by consensus. It began in March.",
    choices: [
      { label: "Block, respectfully", check: { skill: "negotiation", difficulty: "medium" },
        success: [{ text: "{skilled} proposes that everyone just hand over what they brought. There's a silence, then twinkling fingers. It's the fastest vote in city history.", effects: { money: 110, food: 10, morale: 8 } }],
        failure: [{ text: "A subcommittee is formed about you. It's very supportive.", effects: { morale: 4, money: 40 } }] },
      { label: "Raid the snack table", outcomes: [{ text: "Hummus, in five competing styles. You're thorough.", effects: { food: 12, health: 6 } }] }
    ] },
  { id: "rs-paradise-roller", title: "Roller Derby Night", where: "paradise", tags: ["arrival"],
    text: "It's derby night in {stop}. Tonight's bout is the Quorum Breakers against the Zoning Violations, and the Breakers are one skater short.",
    choices: [
      { label: "Put someone in skates", outcomes: [{ weight: 2, text: "{member} skates under the name Van Damage and does not fall down until after the photo.", effects: { morale: 18, money: 40 } }, { weight: 1, text: "{member} falls down immediately, to a standing ovation. The team medic is excellent.", effects: { morale: 14, healthOne: -6 } }] },
      { label: "Run the merch table", outcomes: [{ text: "You sell two hundred stickers and get a cut, a hot dog, and a black eye you can't explain.", effects: { money: 80, food: 4, morale: 6 } }] }
    ] },
  { id: "rs-paradise-repair", title: "Repair Café", where: "paradise", tags: ["arrival", "vehicle"], conditions: { maxVan: 85 },
    text: "The Repair Café in {stop} fixes anything for free if you sit and learn how. Eleven retirees have already surrounded the van. One is wearing a headlamp.",
    choices: [
      { label: "Sit and learn", outcomes: [{ text: "You learn what a serpentine belt is, who invented it, and what's wrong with the man who invented it. The van sounds ten years younger.", effects: { van: 30, morale: 6 } }] },
      { label: "Let them argue it out", outcomes: [{ text: "They fix it twice, in opposite directions. Somehow it holds.", effects: { van: 20, morale: 4 } }] }
    ] }
];
