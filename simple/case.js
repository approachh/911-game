// The case: what really happened tonight, picked anew each time the game starts, and everything that follows from it:
// what lies in the flat, what each neighbour saw, and who lies about it.
//   husband: Paul came for Megan.  brother: Danny came for money.  staged: she left by herself and made it look bad.
const CASE = (() => {
  const asked = new URLSearchParams(location.search).get('case'), all = ['husband', 'brother', 'staged'];
  const truth = all.includes(asked) ? asked : all[Math.floor(Math.random() * all.length)];
  const by = o => o[truth];

  // Things to look at in the flat: what the officer says, and what goes into the notebook.
  const clues = {
    blood: { name: 'Blood', say: 'Blood by the fallen chair. Not much of it. And nobody here.', note: 'Kitchen: some blood by a fallen chair. No body.' },
    cups: { name: 'Two cups', say: 'Two cups. One is still warm. She knew whoever came in.', note: 'Kitchen: two cups on the table, one still warm.' },
    knife: { name: 'Knife block', say: 'One knife is missing.', note: 'Kitchen: one knife missing from the block.' },
    calls: { name: 'Phone', say: ['Eight calls to 911 since spring. The last two were mine. I closed them both.', 'And tonight, at 2:24, she rang a bar. The Lock, on Canal Street.'], note: 'Phone: eight calls to 911 since spring. I answered the last two. Her last call tonight, 2:24: The Lock, a bar on Canal Street.' },
    suitcase: { name: 'Suitcase', say: 'Her clothes, and a child\'s. And a receipt: Starlite Motel, room six, two nights, cash.', note: 'Bedroom: a suitcase half packed, for a woman and a child. A receipt in it: Starlite Motel, Route 9, room 6.' },
    photo: { name: 'Photo', say: 'Megan, a boy, a man. Somebody has scratched the man\'s face out.', note: 'Bedroom: a family photo with the man\'s face scratched out.' },
    nest: { name: 'Bed in the wardrobe', say: 'A child sleeps in here. He drew his home... and a police car, driving away.', note: 'Wardrobe: a child has been sleeping here. He drew a police car driving away.' },
    sink: { name: 'Sink', say: 'Somebody washed blood off their hands. Took their time over it.', note: 'Bathroom: blood washed off in the sink.' },
    trace: by({
      husband: { name: 'Jacket', say: 'A man\'s work jacket, soaking in the bath. The name tag says PAUL.', note: 'Bathroom: a man\'s work jacket in the bath, name tag PAUL.' },
      brother: { name: 'Slip of paper', say: 'A pawn ticket. A woman\'s ring, forty dollars. Signed D. Reyes.', note: 'Bathroom: a pawn ticket for a ring, signed D. Reyes.' },
      staged: { name: 'Something in the bin', say: 'A needle, a tube, a cotton pad. All wrapped up neatly. This was not a fight.', note: 'Bathroom bin: a needle and a tube for drawing blood, neatly wrapped.' }
    }),
    // The bar (bar.js)
    b_napkin: { name: 'Napkin', say: '"Starlite. Six. Saturday." Pressed so hard that the pen went through. He knew where she was going.', note: 'A napkin on the bar: "Starlite. Six. Saturday." Somebody knew about the motel.', place: 'The Lock Bar' },
    b_box: { name: 'Empty box', say: 'A box for a thirty-eight, and six cartridges gone from the packet. The box is empty.', note: 'An empty box for a .38 revolver in the back room. Six cartridges are gone.', place: 'The Lock Bar' },
    b_book: { name: 'Book of debts', say: "D. Reyes, fourteen hundred. Tuesday, nine in the morning. That's today.", note: 'A book of debts: D. Reyes owes 1,400 dollars, due today at nine.', place: 'The Lock Bar' },
    b_bag: { name: 'Handbag', say: "Megan's bag. Her cards, a child's drawing. He paid with the whole bag.", note: "Megan's handbag is in the back room of the bar.", place: 'The Lock Bar' },
    b_tape: { name: 'Monitor', say: 'The camera over the bar. Ten to three: Paul Doyle on his stool. He never left.', note: "The bar's camera shows Paul Doyle on his stool at 2:50.", place: 'The Lock Bar' },
    b_tab: { name: 'Bill', say: 'Paul Doyle. Nine beers. Signed at five to three.', note: 'Paul Doyle signed his bill in the bar at 2:55.', place: 'The Lock Bar' },
    // The motel (motel.js)
    m_door: { name: 'Broken lock', say: "Kicked in. One kick. He didn't wait for the key.", note: 'The door was kicked in.', place: 'Starlite Motel, room 6' },
    m_prints: { name: 'Boot prints', say: 'Wet boots, a big man. In, to the bathroom, and out again. He found nobody.', note: 'Wet prints of big boots go to the bathroom and back out. He found nobody.', place: 'Starlite Motel, room 6' },
    m_photo: { name: 'Photo', say: "Megan and the boy. He has been showing it around. There's blood on the corner.", note: 'A photo of Megan and Noah with a bloody thumbprint. He is looking for them.', place: 'Starlite Motel, room 6' },
    m_receipt: { name: 'Receipt', say: 'Canal Street Auto. Served by Paul. He dropped it.', note: 'A receipt from Canal Street Auto, served by Paul.', place: 'Starlite Motel, room 6' },
    m_towel: { name: 'Towel', say: 'Soaked through. That hand needs a hospital.', note: 'A towel soaked in fresh blood.', place: 'Starlite Motel, room 6' },
    m_knife: { name: 'Knife', say: 'The knife from her kitchen. The blood is on the handle side. He was holding the blade.', note: 'The knife missing from 4C. Whoever bled was holding the blade.', place: 'Starlite Motel, room 6' },
    m_letter: { name: 'Letter', say: '"Meg, I am sorry. Take Noah and go. Don\'t open to him. Don\'t open to me."', note: 'A letter from Danny to Megan: "Take Noah and go. Don\'t open to him. Don\'t open to me."', place: 'Starlite Motel, room 6' },
    m_drawing: { name: 'Drawing', say: 'The police car again. This time it stands still, and somebody small is waving.', note: "A child's drawing, fresh. A police car, and a small figure in yellow.", place: 'Starlite Motel, room 6' },
    m_bus: { name: 'Bus tickets', say: 'Two tickets north, 6:40 this morning. One adult, one child. One way.', note: 'Two one-way bus tickets north for 6:40, one adult and one child.', place: 'Starlite Motel, room 6' },
    m_plaster: { name: 'Plaster', say: 'A plaster and a bit of cotton. The kind you get after giving blood.', note: 'A plaster and cotton wool, as after giving blood.', place: 'Starlite Motel, room 6' },
    m_coat: { name: 'Small coat', say: "A child's coat. Yellow. Still wet.", note: "In the office: a child's yellow coat, still wet.", place: 'Starlite Motel, office' }
  };

  // Neighbours. A topic can be asked once; needs: notes that must be in the notebook first.
  // Lines: '>' is the officer, '(' is something seen, anything else is the neighbour.
  // calm: only with the pistol put away; otherwise they say `afraid` and the topic stays open.
  const neighbours = {
    '4A': {
      name: 'Ruth Kessler', figure: 'neighbor',
      hello: ['Officer. Thank God. I\'m the one who called.', 'Keep your voice down, please.'],
      scared: ['Oh! Please... put that away. I\'m seventy-four years old.'],
      again: ['Did you find her?'],
      bye: ['Find that girl. Please.'],
      topics: [
        { id: 'ruth_heard', ask: 'What did you hear?', say: ['Shouting, about ten to three. Then Megan screamed. Just once.', 'Something heavy fell. After that, nothing.', 'Nothing is worse.'],
          note: 'Shouting at about 2:50, one scream, something heavy fell. Then silence.' },
        { id: 'ruth_saw', ask: 'Did you see anyone leave?', needs: ['ruth_heard'], calm: true, afraid: ['I... I didn\'t look. I was afraid.', '(She can\'t take her eyes off your pistol.)'],
          ...by({
            husband: { say: ['I looked through the peephole. I know I shouldn\'t.', 'A big man in a shirt, no jacket. In this rain. He took the stairs.'], note: 'Saw a big man leave by the stairs, without a jacket.' },
            brother: { say: ['I looked through the peephole. I know I shouldn\'t.', 'A young man, very thin. His hand was wrapped in a towel.', 'He kept saying "I\'m sorry, I\'m sorry."'], note: 'Saw a thin young man leave with a towel round his hand, saying "I\'m sorry".' },
            staged: { say: ['I looked through the peephole. I know I shouldn\'t.', 'Two people. One of them was very small.', 'I couldn\'t see faces. But they weren\'t running.'], note: 'Saw two people leave, one very small. They were not running.' }
          }) },
        { id: 'ruth_name', ask: by({ husband: 'Did you know him?', brother: 'Did you know him?', staged: 'Was it Megan and the boy?' }), needs: ['ruth_saw'], calm: true, afraid: ['I don\'t want any trouble.'],
          ...by({
            husband: { say: ['...It was Paul. Her husband. He moved out in the spring.', 'Please don\'t tell him it was me.'], note: 'The man was Paul Doyle, the husband. He moved out in spring.' },
            brother: { say: ['That was Danny. Her brother.', 'He comes when he needs money. She always gives it to him.'], note: 'The man was Danny Reyes, Megan\'s brother. He comes to her for money.' },
            staged: { say: ['If I had to swear? No.', 'But the small one had a yellow coat. Noah has a yellow coat.'], note: 'The small one wore a yellow coat, like Noah\'s.' }
          }) },
        { id: 'ruth_boy', ask: 'There is a child\'s bed in the wardrobe.', needs: ['nest'], say: ['Noah. He\'s seven.', 'When they shout, he goes in there and shuts the door.', 'He told me it\'s his police station.'], note: 'The boy is Noah, seven. He hides in the wardrobe when there is shouting.' },
        { id: 'ruth_calls', ask: 'This wasn\'t your first call.', needs: ['calls'], say: ['Eight times, Officer. You came yourself. Twice.', 'You stood right there and told me they had calmed down.', '> I remember.'], note: 'She called eight times. Twice I told her they had calmed down.' },
        { id: 'ruth_leon', ask: 'The man in 4E says he slept through it.', needs: ['leon_heard'], say: ['Leon? His door opened right after the scream.', 'It squeaks. I\'ve been listening to it for eleven years.'], note: 'Leon\'s door in 4E opened right after the scream.', against: 'leon_heard' }
      ]
    },
    '4E': {
      name: 'Leon Marsh', figure: 'hale',
      hello: ['What? Do you know what time it is?'],
      scared: ['Whoa, whoa! Easy. I live here, okay?'],
      again: ['You again.'],
      bye: ['Yeah. Good night.'],
      topics: [
        { id: 'leon_heard', ask: 'Did you hear a scream?', say: ['No. I was asleep.', 'I didn\'t hear a thing.'], note: 'Says he was asleep and heard nothing.' },
        { id: 'leon_knows', ask: 'How well do you know Megan Doyle?', say: ['We say hello. That\'s all.', '(He answers before you finish the question.)'], note: 'Says he hardly knows Megan. Answered too fast.' },
        { id: 'leon_door', ask: 'Your door opened right after the scream.', needs: ['ruth_leon'], calm: true, afraid: ['I\'m not saying anything with a gun out.'],
          ...by({
            husband: { say: ['...Fine. Paul rang me from downstairs. Said he forgot his key.', 'So I let him in. I didn\'t know. I swear I didn\'t know.'], note: 'Admits he let Paul Doyle into the building tonight.' },
            brother: { say: ['...Okay. I looked out. Danny was standing there, bleeding.', 'He asked for a towel, I gave him a towel. I didn\'t ask.', 'I should have asked.'], note: 'Admits he saw Danny Reyes bleeding and gave him a towel.' },
            staged: { say: ['...I looked out. There was nobody. I went back to bed.', '(He looks past you, at the lift.)'], note: 'Changed his story: he did look out, but "saw nobody".' }
          }) },
        { id: 'leon_case', ask: 'She was packing. Where was she going?', needs: ['suitcase'],
          ...by({
            husband: { say: ['She found a place. I was going to help her move on Saturday.', 'Paul wasn\'t supposed to know.'], note: 'Megan was moving out on Saturday. Paul was not supposed to know.', against: 'leon_knows' },
            brother: { say: ['Her mother\'s. She said she was done paying for everybody.'], note: 'Megan was going to her mother\'s. She was "done paying for everybody".' },
            staged: { say: ['How should I know?', '(There is a matchbook on the shelf behind him: STARLITE MOTEL.)'], note: 'Says he doesn\'t know where she was going. A matchbook on his shelf: Starlite Motel.' }
          }) },
        { id: 'leon_trace', needs: by({ husband: ['trace'], brother: ['trace'], staged: ['trace', 'leon_door'] }), calm: true, afraid: ['Put the gun away and we\'ll talk.'],
          ...by({
            husband: { ask: 'Paul left his work jacket in her bath.', say: ['He wears it at the garage. The one on Canal Street.', 'He sleeps there now.'], note: 'Paul works and sleeps at the garage on Canal Street.' },
            brother: { ask: 'Who is D. Reyes?', say: ['Danny. He pawns everything.', 'Try the bar on Canal Street. He\'s always in that bar.'], note: 'Danny is usually in the bar on Canal Street.' },
            staged: { ask: 'That blood was drawn with a needle. Is she alive, Leon?', say: ['...Eight times. Eight times she called you people.', 'What was she supposed to do? Wait for nine?', '> Where is she?', 'Somewhere you\'re not.'], note: 'Leon knows where Megan is, and that she is alive. He helped her.', against: 'leon_knows' }
          }) }
      ]
    },
    '4D': {
      name: 'Voice behind the door',
      hello: ['Go away. I\'ve got nothing to say to the police.'],
      scared: ['I can see the gun through the peephole. Go away!'],
      again: ['Still here?'],
      bye: ['Good night.'],
      topics: [
        { id: 'novak_heard', ask: 'Sir, did you hear anything tonight?', say: ['I hear everything. These walls are paper.', 'It\'s you people who hear nothing.'], note: 'Hears everything through the walls. Does not trust the police.' },
        { id: 'novak_lift', ask: 'Did anybody use the lift?', needs: ['novak_heard'], calm: true, afraid: ['Put it away first.'],
          ...by({
            husband: { say: ['No. Somebody came up the stairs at twenty to three. Heavy boots.', 'Same boots went down at three.'], note: 'Heavy boots came up the stairs at 2:40 and went down at 3:00.' },
            brother: { say: ['It came up at half past two. Somebody got out, coughing.', 'He didn\'t take it down. He ran down the stairs.'], note: 'Somebody came up by lift at 2:30, coughing, and later ran down the stairs.' },
            staged: { say: ['It went down just before three. Nice and quiet.', 'Nobody was running. Funny, after a scream like that.'], note: 'The lift went down quietly just before 3:00. Nobody was running.' }
          }) },
        { id: 'novak_calls', ask: 'You could have called us.', needs: ['calls'], say: ['I did, once. You wrote it down and went home.'], note: 'Called the police about 4C once. Nothing came of it.' },
        { id: 'novak_open', ask: 'Open the door, please.', say: ['Have you got a warrant?', 'No? Then good night.'] }
      ]
    },
    clerk: {
      name: 'Sam Cho', figure: 'gun2', place: 'Starlite Motel',
      hello: ['Rooms are forty a night. Cash.', '(He sees the badge and puts his magazine down.)', 'Something wrong, Officer?'],
      scared: ['Whoa! There is sixty dollars in the drawer, that\'s all there is! Oh. Police. Put that away, please.'],
      again: ['Anything else, Officer?'],
      bye: ['Mind the step. It floods.'],
      topics: [
        { id: 'sam_room', ask: 'Who is in room six?',
          ...by({
            husband: { say: ['Nobody. A woman called Reyes booked it on Friday. Two nights, cash.', 'She never came.'], note: 'A woman called Reyes booked room 6 on Friday, in cash. She never came.' },
            brother: { say: ['A woman called Reyes booked it on Friday. Then her brother turned up instead.', 'I gave him the key. He didn\'t look good.'], note: 'A woman called Reyes booked room 6. Her brother came instead, and he is still there.' },
            staged: { say: ['Six? Six is empty.', '(Behind him there is a hook for every key. The one for six has no key on it.)'], note: 'Says room 6 is empty, but its key is gone.' }
          }) },
        { id: 'sam_came', ask: 'Did anybody come here tonight?', needs: ['sam_room'], calm: true, afraid: ['I can\'t think with that thing out.'],
          ...by({
            husband: { say: ['A big man, not long before you. No jacket. Wet to the skin.', 'He had a photo of a woman and a boy. I said I never saw them.', 'He kicked the door in anyway.'], note: 'A big man without a jacket came with a photo of a woman and a boy, and kicked in the door of room 6.' },
            brother: { say: ['Just him. Shaking all over, with a towel round his hand.', 'He asked me for bandages. I told him this isn\'t a hospital.'], note: 'Danny came shaking, with a towel round his hand, and asked for bandages.' },
            staged: { say: ['Nobody. Quiet night.', '(He moves a little, so that he stands in front of the coats.)'], note: 'Says nobody came tonight.' }
          }) },
        { id: 'sam_phone', ask: 'Did Megan Doyle call you?', needs: ['sam_came'], calm: true, afraid: ['Put it away and I\'ll tell you.'],
          ...by({
            husband: { say: ['She rang after three. From a pay phone, I could hear the rain.', 'She said, "If a man comes, I was never there."', 'I could hear a kid, too.'], note: 'Megan rang the motel after three, from a pay phone, with a child beside her. They got away from him.' },
            brother: { say: ['After three. She asked if her brother was here.', 'I said yes. She said, "Then I can\'t come," and hung up.'], note: 'Megan rang the motel after three. She stayed away when she heard Danny was there.' },
            staged: { say: ['Who?', '(He says it before you finish the name.)'], note: 'Pretends he has never heard of Megan Doyle.' }
          }) },
        { id: 'sam_coat', ask: 'Whose is the yellow coat?', needs: ['m_coat', 'sam_came'], say: ['...Lost property.', '> It\'s still wet.', '(He looks at the door of room six. Only for a second.)'], note: 'Cannot explain the wet yellow coat. He looked towards room 6.', against: 'sam_came' },
        { id: 'sam_knew', ask: 'You knew she was in there.', needs: ['megan_alive'], say: ['Leon Marsh asked me. He sat with my mother when she was dying. Every night, for nothing.', 'So when he asks, I don\'t see anybody.'], note: 'Hid Megan because Leon Marsh asked him to.', against: 'sam_room' }
      ]
    },
    danny: {
      name: 'Danny Reyes', figure: 'cop', place: 'Starlite Motel, room 6',
      hello: ['Don\'t. Don\'t come any closer.', '(He holds one hand against his chest. The towel round it is red.)'],
      scared: ['Please! Please don\'t shoot! I haven\'t got anything!'],
      again: ['Did you find them?'],
      bye: ['If you find her, tell her I\'m sorry.'],
      topics: [
        { id: 'danny_what', ask: 'What happened in the flat?', calm: true, afraid: ['Not with that. Please. Not with that.'], say: ['I needed forty dollars. She said no. She never says no.', 'I grabbed her bag. She had the knife in her hand, she was cutting bread.', 'I took hold of the wrong end.'], note: 'He came for money and grabbed the knife by the blade. The blood in the kitchen is his.' },
        { id: 'danny_where', ask: 'Where are Megan and Noah?', needs: ['danny_what'], say: ['She took him and went down the fire escape. In the rain.', 'She looked at me like I was Paul.', 'I came here to say sorry. I knew she had the room. She won\'t come now.'], note: 'Megan and Noah fled down the fire escape, alive. She was afraid of him.' },
        { id: 'danny_ring', ask: 'You pawned her ring.', needs: ['trace', 'danny_what'], say: ['It was our mother\'s.', 'Forty dollars. I can\'t even tell you what I spent it on.'], note: 'He pawned their mother\'s ring for forty dollars.' },
        { id: 'danny_hand', ask: 'You need a doctor.', needs: ['danny_where'], say: ['After. Find her first.', 'You people never come twice. Come twice for her.', '> I did come twice.', '(He looks at your badge, and then away.)'] }
      ]
    },
    megan: {
      name: 'Voice behind the door', place: 'Starlite Motel, room 6', still: true,
      hello: ['(Behind the door somebody stops breathing.)', 'Who is it?'],
      scared: ['I can see you through the keyhole. You\'ve got a gun. Please. My son is in here.'],
      again: ['You\'re still here.'],
      bye: ['(You hear her sit down on the floor, with her back against the door.)'],
      topics: [
        { id: 'megan_alive', ask: 'Police. Is that you, Megan?', calm: true, afraid: ['Put it away. Then I\'ll talk.'], say: ['...How did you find us?', '> You left the receipt in the suitcase.', 'I was in a hurry.'], note: 'Megan Doyle and Noah are alive. They are hiding in the bathroom of room 6.' },
        { id: 'megan_noah', ask: 'Is Noah all right?', needs: ['megan_alive'], say: ['He\'s asleep in the bath. On all the towels.', 'He says it\'s his police station.'] },
        { id: 'megan_blood', ask: 'It was your blood in the kitchen.', needs: ['megan_alive'], say: ['Leon used to be a nurse. One tube. It looks like more on a floor.', 'If a woman leaves, it\'s a file in a drawer. If there\'s blood, somebody asks about the husband.', 'I wanted somebody to ask. Just once.'], note: 'She staged it with Leon\'s help, so that somebody would finally look at Paul.' },
        { id: 'megan_calls', ask: 'You called us eight times.', needs: ['megan_alive', 'calls'], say: ['I know your voice. You came twice.', 'You said, "Have a good night, ma\'am."', '> I remember.', 'He waited until your car had gone.'], note: 'After I left, Paul waited until my car had gone.' },
        { id: 'megan_silent', ask: 'I was never here. Catch your bus.', needs: ['megan_blood'], not: ['megan_report'], say: ['...Why?', '> Because I closed two of those calls.', '(It is quiet for a long time.)', 'Thank you.'], note: 'I told Megan I was never here. Her bus leaves at 6:40.' },
        { id: 'megan_report', ask: 'I have to report this.', needs: ['megan_blood'], not: ['megan_silent'], say: ['Then he\'ll know where we are by breakfast.', 'You know he will. You\'ve met him.'], note: 'I told Megan I have to report that I found her.' }
      ]
    },
    frank: {
      name: 'Frank Dolan', figure: 'hall', place: 'The Lock Bar',
      hello: ['We\'re closed.', '(He looks at the badge.)', 'For you we\'re open. What is it?'],
      scared: ['Hey! Not in here. Nobody pulls a gun in here. Not even you.'],
      again: ['Still here, still closed.'],
      bye: ['Pull the door hard. It sticks.'],
      topics: [
        { id: 'frank_call', ask: 'Megan Doyle rang this bar at 2:24.', needs: ['calls'],
          ...by({
            husband: { say: ['She rings most nights. Asks if Paul is still here. Then she knows if she can sleep.', 'Tonight I told her he had left at two.', 'She didn\'t say anything. She just hung up.'], note: 'Megan rang to ask if Paul was still in the bar. He had left at two.' },
            brother: { say: ['She was looking for Danny. I told her he was on his way to her.', '"How much does he need?" she said.'], note: 'Megan rang about Danny. Frank told her he was on his way to her, for money.' },
            staged: { say: ['She asked for Paul, so I gave him the phone. He was sitting right there.', 'He listened for a bit. Then he laughed and hung up.'], note: 'Megan spoke to Paul on the bar\'s phone at 2:24. She knew where he was.' }
          }) },
        { id: 'frank_paul', ask: 'When did Paul Doyle leave?', calm: true, afraid: ['Put that thing away and ask me again.'],
          ...by({
            husband: { say: ['Two o\'clock. He had been writing on a napkin all night. The same three words.', 'He was sober. That was the bad part.'], note: 'Paul left the bar at two, sober. Frank found that worse.' },
            brother: { say: ['Paul? He hasn\'t been in since Friday. He\'s on nights at the garage this week.'], note: 'Paul has not been in the bar tonight. He works nights this week.' },
            staged: { say: ['Three, when I threw everybody out. He never got off that stool.', 'I know what he is, Officer. But he was here.'], note: 'Paul sat in the bar until three. He was not in 4C at 2:50.' }
          }) },
        { id: 'frank_danny', ask: 'Do you know Danny Reyes?',
          ...by({
            husband: { say: ['Megan\'s brother. He fell asleep in that corner around ten.', 'I put him in a cab at one. He couldn\'t have climbed a stair.'], note: 'Danny was drunk and asleep in the bar until one, then went home in a cab.' },
            brother: { say: ['He owes me two hundred. That I can live with.', '(He lowers his voice.)', 'He owes Marcus a lot more. Marcus doesn\'t write poems about it.'], note: 'Danny owes a lot of money to Marcus, the man at the back door.' },
            staged: { say: ['Danny\'s in St. Anne\'s since Sunday. His liver.', 'She brought him pyjamas. She\'s the only one who went.'], note: 'Danny has been in hospital since Sunday.' }
          }) },
        { id: 'frank_back', ask: 'What is in the back room?', say: ['Beer. A broken chair.', '(He doesn\'t look at you. He looks at the big man by the door.)'], note: 'Says there is only beer in the back room. A big man is standing in front of its door.' }
      ]
    },
    marcus: {
      name: 'Marcus Bell', figure: 'gun1', place: 'The Lock Bar',
      hello: ['Toilet\'s out of order.', '(He doesn\'t move away from the door.)'],
      scared: ['(He looks at the pistol, then at you. He shows you his hands, very slowly.)', 'You sure about this?'],
      again: ['What now?'],
      bye: ['Mm.'],
      topics: [
        { id: 'marcus_word', ask: 'Megan Doyle is missing. And her boy.', needs: ['frank_call'], not: ['marcus_gun'], calm: true, afraid: ['You talk to me about a boy with that in your hand?'], say: ['Megan. The one who rings.', '(He thinks about it for a while.)', 'I\'ve got a girl that age. Go on, look. I was never asked.', '(He steps away from the door.)'], note: 'Let me into the back room when he heard about Megan and Noah.' },
        { id: 'marcus_gun', ask: 'Step away from the door.', not: ['marcus_word'], armed: true, refuse: ['Have you got a paper that says so?', '(He folds his arms.)'], say: ['(He steps aside. He never takes his eyes off your badge.)', 'Twenty-two ninety-one. I\'ll remember that.'], note: 'I moved him from the door with my pistol. He remembered my number.' },
        ...by({
          husband: [{ id: 'marcus_sold', ask: 'Who has the revolver from that box?', needs: ['b_box'], calm: true, afraid: ['I don\'t talk to a gun.'], say: ['...Paul Doyle. He gave me three hundred for it. At one o\'clock.', 'He said they had thieves at the garage.', '> Did you believe him?', 'No.'], note: 'Sold Paul Doyle a loaded .38 at one in the morning. Paul is armed.' }],
          brother: [{ id: 'marcus_bag', ask: 'How did you get that handbag?', needs: ['b_bag'], calm: true, afraid: ['I don\'t talk to a gun.'], say: ['Danny threw it on my table. Ten past three. Bleeding like a pig.', 'He said, "Take it, take it, leave her alone."', 'I never said a word about her. I want that written down.'], note: 'Danny brought Megan\'s bag at 3:10, bleeding, to pay his debt.' }],
          staged: [{ id: 'marcus_cam', ask: 'Has anybody else seen that recording?', needs: ['b_tape'], say: ['A man rang yesterday. Asked if the camera works, and how long we keep it.', 'Polite. Sounded tired. Said he was a neighbour.'], note: 'Yesterday a polite, tired man rang and asked about the bar\'s camera. "A neighbour".' }]
        })
      ]
    },
    room5: { name: 'Room 5', nobody: 'Nobody answers. The television is on, very low.' },
    room7: { name: 'Room 7', nobody: 'Nobody answers.' },
    '4B': { name: '4B', nobody: 'Nobody answers. Letters are piling up under the door.' }
  };
  return { truth, clues, neighbours };
})();
