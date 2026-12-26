// The night shift of the 4th Precinct: who they are and what they say. Where they stand: precinct.js; talking: talk.js.
// The player is one of them, a patrol officer. What they say about Alder Street belongs to the old case (CHAPTER.old, story.js).
Object.assign(CASE.neighbours, CHAPTER.people);              // and those of the chapter: chapter1.js
Object.assign(CASE.clues, CHAPTER.clues);
Object.assign(CASE.neighbours, {
  diaz: {
    name: 'Officer Diaz', figure: 'diaz', place: '4th Precinct',
    hello: CHAPTER.old ? ['Evening, Hale.', 'The call on Alder Street is still open. I have nobody left to send.'] : ['Evening, Hale.', 'You\'re dripping on my floor.'],
    scared: ['Hale? Why is that out in here?'],
    again: ['Hale?'],
    bye: ['Be careful out there.'],
    topics: [
      { id: 's_out', ask: 'Who is out tonight?', say: ['Ortiz has a crash on Harbor. Brandt is sitting at St. Mary\'s with a prisoner.', 'And car five is dead again.', ...(CHAPTER.old ? ['> So it\'s me.', 'So it\'s you.'] : ['> Quiet night, then.', 'Don\'t say that word in here.'])] },
      ...(CHAPTER.old ? [{ id: 's_alder', ask: 'What do we have on Alder Street?', say: ['Two minutes past three. A neighbour, Mrs. Kessler. Shouting, a scream, then something heavy fell.', 'That building calls a lot. Mostly it\'s nothing.', '> Mostly.'] },
      { id: 's_radio', ask: 'If I need people, who can come?', say: ['Ortiz, when the tow truck shows up. An hour, if we\'re lucky.', 'Until then you\'re on your own. So call me when you get there.'] }] : [])
    ]
  },
  park: {
    name: 'Officer Park', figure: 'park', place: '4th Precinct',
    hello: ['(He stands halfway up, then sits down again.)', 'Hale! I thought you were the captain. The report is almost done.'],
    scared: ['(He lifts his hands off the keyboard.)', 'Hale?'],
    again: ['Almost done. Really.'],
    bye: ['Stay dry.'],
    topics: [
      { id: 's_report', ask: 'Which report?', say: ['The stolen bicycle. I\'m on page four.', '> Four pages for a bicycle?', 'It had a bell.', '> One page, Park.'] },
      { id: 's_family', ask: 'You get a family call. What do you do first?', say: ['Split them up. Talk to each one alone.', '> And if she says everything is fine?', 'Then I look at her, and I ask again. Alone.', 'You taught me that.', '(You did.)'] }
    ]
  },
  osei: {
    name: 'Detective Osei', figure: 'osei', place: '4th Precinct',
    hello: ['(He covers the phone with his hand.)', 'Ryan. Make it quick, the lab has me on hold.'],
    scared: ['(He looks at the pistol, then at you.)', 'Put that away, Ryan.'],
    again: ['Still on hold.'],
    bye: ['(He goes back to the phone.)'],
    topics: [
      { id: 's_harbor', ask: 'Anything new on the Harbor Avenue burglaries?', say: ['Seven shops and not one broken lock. Somebody has keys.', 'I need two people on Friday night.', '> Take Nowak. And Park, if he finishes his bicycle.'] },
      { id: 's_help', ask: 'I may need a detective tonight.', say: [...(CHAPTER.old ? ['For a noise call?'] : []), '(He looks at you a moment longer.)', 'If it turns into something, you ring me. Not the captain. Me.'] }
    ]
  },
  nowak: {
    name: 'Officer Nowak', figure: 'nowak', place: '4th Precinct',
    hello: ['Hale. The coffee is fresh.', 'Well. It\'s coffee.'],
    scared: ['Whoa. Hale?'],
    again: ['Hale.'],
    bye: ['I\'ll keep the lights on.'],
    topics: [
      { id: 's_board', ask: 'Do you see something on that board?', say: ['Osei says somebody has keys. I say somebody used to work there.', '> Tell him.', 'I did. He said "hm".'] },
      { id: 's_cell', ask: 'Who have we got in the cell?', say: ['Mr. Dunn. He slept in the door of the bank, then he sang at us for an hour.', 'He gets a blanket and a breakfast, and then he goes home.'] },
      { id: 's_ride', ask: 'Can you come with me?', say: ['Captain\'s order. Never less than two of us in the house at night.', '> I know. I read it.'] }
    ]
  },
  dunn: {
    name: 'Mr. Dunn', figure: 'drunk', place: '4th Precinct',
    hello: ['(He opens one eye.)', 'Is it morning?', '> Not yet.'],
    scared: ['(He opens one eye, sees the pistol, and shuts it again.)'],
    again: ['Is it morning now?'],
    bye: ['(He is asleep before you turn round.)'],
    topics: [
      { id: 's_warm', ask: 'Are you warm enough?', say: ['Warmer than the bank.', 'You\'re the one who drives around all night. You\'re all right.'] },
      { id: 's_song', ask: 'I hear you sang for them.', say: ['They didn\'t know the words.', 'Nobody knows the words any more.'] }
    ]
  }
});
