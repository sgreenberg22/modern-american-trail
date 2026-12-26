// Checkpoint small talk for the "Talk Your Way Past" minigame. Each round has
// one smooth reply, one that's fine, and one that is honest. sus: change to
// the suspicion meter.
export interface TalkRound { ask: string; replies: { text: string; sus: number; back: string }[] }

const r = (ask: string, smooth: [string, string], fine: [string, string], bad: [string, string]): TalkRound =>
  ({ ask, replies: [{ text: smooth[0], sus: -12, back: smooth[1] }, { text: fine[0], sus: 6, back: fine[1] }, { text: bad[0], sus: 26, back: bad[1] }] });

export const TALKS: TalkRound[] = [
  r("Where are you folks headed?", ["Family reunion. There'll be ham.", "\"Ham,\" he repeats, softly."], ["East.", "\"East is a big place.\""], ["Somewhere with a functioning library.", "He writes down LIBRARY and underlines it."]),
  r("Any fruits, vegetables or literature?", ["Just jerky, sir.", "He salutes the jerky."], ["One banana.", "He asks to see the banana's papers."], ["Define literature.", "He has a card that defines it. The card is one word long."]),
  r("What's that smell?", ["Diesel. We love it.", "His eyes get a little wet."], ["Old sandwich.", "He believes you. He looks sorry for you."], ["Nag champa.", "He reaches for the radio."]),
  r("That a bike rack?", ["It's a gun rack that got sick.", "\"Hope she pulls through.\""], ["Came with the van.", "\"So did the bumper sticker shadow?\""], ["For commuting, mostly.", "The word commuting goes on a form."]),
  r("Who'd you root for Sunday?", ["The team. All the way.", "\"THE TEAM,\" he yells, and high-fives you."], ["I missed it.", "He gives you a moment to take that back."], ["Is that the one with the bases?", "Somewhere, a siren starts."]),
  r("How do you take your coffee?", ["Black. From a gas station.", "He nods like you've passed something."], ["With milk.", "\"What kind of milk?\" The air changes."], ["Oat, if you have it.", "He takes one full step back."]),
  r("Your tag says Oregon.", ["That's why we're leaving Oregon.", "\"Welcome home,\" he says, to people he has never met."], ["It's a rental.", "\"A rental with a sticker about bees?\""], ["Land of the Chinook people, actually.", "He was not trained for this. He calls someone who was."]),
  r("You folks believe in anything?", ["Low prices.", "\"Amen,\" says a voice from inside the booth."], ["Sure. Lots of things.", "\"Lots?\""], ["The social contract.", "\"We'll need to see that contract.\""]),
  r("What do you do for work?", ["Trucks.", "He does not ask a follow-up. Nobody ever has."], ["Computers.", "\"What about them?\""], ["I facilitate workshops.", "He asks you to step out and facilitate standing over there."]),
  r("Is that podcast political?", ["It's about knives.", "He asks for the name of the podcast."], ["It's about history.", "\"Which version?\""], ["Everything is political.", "He nods slowly and closes the gate."]),
  r("Why are there books in the back?", ["They're hollow. Full of ammo.", "He's visibly relieved."], ["Kindling.", "\"That's a lot of kindling with bookmarks in it.\""], ["We're between chapters.", "It's the best joke you've made all week. He hates it."]),
  r("Anything to declare?", ["Just my admiration.", "He fixes his collar."], ["No, sir.", "\"That's what the last van said.\""], ["The pursuit of happiness.", "\"That's been discontinued.\""]),
  r("What temperature is it, in your opinion?", ["Same as it ever was.", "\"Thank you,\" he says. \"You'd be surprised.\""], ["Warm?", "\"Warm like a nice day, or warm like a trend?\""], ["1.5 degrees over baseline.", "He takes off his sunglasses. There are more sunglasses."]),
  r("Do you know why I stopped you?", ["Because you're good at your job.", "He's quiet for a while. \"My dad never said that.\""], ["The taillight?", "\"It is now.\""], ["A system that rewards quotas?", "He would like you to repeat that for the body camera, which is off."]),
  r("Name three presidents.", ["The first one, the tall one, and the current one.", "\"In that order,\" he says approvingly."], ["Do governors count?", "\"Do they?\" He really isn't sure."], ["Of which co-op?", "Your van gets a new sticker. It's orange."]),
  r("How big is your flag?", ["At home? You can't see the home.", "He takes off his hat."], ["Regular size.", "\"There is no regular size anymore.\""], ["It's a pride one, about yay big.", "He measures the yay."]),
  r("What's in the cooler?", ["Beer and beer.", "\"And what's under the beer?\" \"Beer.\" You're through."], ["Lunch.", "\"What kind of lunch needs a cooler that nice?\""], ["Tempeh.", "He says it back wrong and arrests the word."]),
  r("Recite something patriotic.", ["\"Zero percent APR.\"", "He puts his hand over his heart."], ["The first half of the anthem.", "You hum the second half. So does he. Nobody knows it."], ["The First Amendment.", "\"That one's been moved to the appendix.\""]),
  r("You vaccinated?", ["Against what?", "\"Exactly,\" he says. You did not mean it that way."], ["That's private.", "\"It was.\""], ["Fully boosted.", "He zips up his jacket."]),
  r("You mind if my supervisor listens in?", ["I'd be honored to be supervised.", "The supervisor asks if you're hiring."], ["Go ahead.", "A second pair of sunglasses arrives."], ["Do you mind if my lawyer does?", "Everyone listens to everyone for ten minutes."]),
  r("What's your favorite amendment?", ["The loud one.", "He fires an imaginary one into the air."], ["They're all good.", "\"They are not.\""], ["The Nineteenth.", "He counts on his fingers and gets angry at nine."]),
  r("How'd you hear about this road?", ["A guy at a truck show.", "\"Dale?\" \"Dale.\" You have never met Dale."], ["GPS.", "\"Whose GPS?\""], ["Public radio.", "The word public does a lot of damage."]),
  r("You planning to vote?", ["Whatever you're having.", "He gives you a pre-filled one."], ["Is there one coming up?", "\"That's the spirit.\""], ["Early and by mail.", "He puts the entire van in an evidence bag, or tries to."]),
  r("Sing along if you know this one.", ["You already are, at full volume.", "You have to do the harmony. You do the harmony."], ["You mouth the words.", "He watches your mouth very carefully."], ["Isn't this song about veterans being abandoned?", "He listens to the verse for the first time in his life. It's a hard moment."]),
  r("What's that sticker cover up?", ["A worse sticker.", "\"We've all been there.\""], ["Rust.", "He picks at a corner."], ["COEXIST.", "\"With who?\" he asks, and he means it."]),
  r("Last one. Are you happy?", ["Never been asked that by a man with a better mustache.", "He opens the gate himself."], ["Getting there.", "\"Where's there?\""], ["Are you?", "He sits down on the guard rail. It takes a while."])
];
