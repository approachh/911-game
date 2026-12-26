// Chapter 1, "Lost Contact": how it begins, what is said on the radio and which call the officer gets. Only the story is here;
// story.js makes it happen.
//
// An event starts by itself, once, when `when(s)` has been true for `after` seconds. s, the facts: { inCar, at, driving, done(id), unit(call),
// seen(id) a clue, found() how many of them, looked() how many of them at the car, met(person) spoken to, told(id) a report to dispatch, asked(id) a topic of a conversation,
// fromCar metres to his own car, sees(call) whether that unit is in sight }.
// first: a number; of several events that could start the one with the highest does (0 if it is left out). late(s): when this is true
// before it has started, it never does. An event happens once, and so does every line of it.
// chatter: true lets the usual murmur of the radio go on underneath. Its steps follow one another:
//   { who, text, voice }   a line on the radio. voice: the name of a recording. There is none yet: put sounds/<voice>.ogg or .mp3
//                          in place, run bake_sounds.py, and it is played and the line stays as long as it lasts.
//   { either: [line, line...] }   the first of these lines whose when(s) is true at that moment; the last one without `when`
//   { pause }              seconds of silence
//   { answer, who, text, voice, again }   waits for the player (key T), shows `answer` meanwhile; then the officer says the line.
//                          again: after so many seconds without an answer the line before is repeated
//   { order, to, task, status, seconds }   sends another unit somewhere (units.js); it takes no time
//   { note: { id, text, who } }   written into the notebook
//   { call }               a call from CALLS becomes the active one
const CHAPTER1 = {
  title: ['CHAPTER 1', 'LOST CONTACT'],
  clock: [1, 30],                                            // when it begins
  start: 'car',                                              // where: in the patrol car...
  at: 'patrol',                                              // ...parked at this address (PLACES in car.js)
  goal: 'precinct',                                          // what the laptop's map shows first
  // Who else is out tonight (units.js). at: an address of the county.
  units: [
    { call: '7', officer: 'Ortiz', at: 'harbor', status: 'BUSY', task: 'Crash, waiting for the tow truck' },
    { call: '9', officer: 'Brandt', at: 'hospital', status: 'BUSY', task: 'With a prisoner' },
    { call: '12', officer: 'Cole', at: 'alder west', status: 'AVAILABLE', task: 'Night Patrol' },
    { call: '21', officer: 'Tran', at: 'mills', status: 'AVAILABLE', task: 'Night Patrol' },
    { call: '31', officer: 'Boyd', at: 'garage', status: 'BUSY', task: 'Alarm call' },
    { call: '40', officer: 'Sgt. Whelan', at: 'precinct', status: 'AVAILABLE', task: 'Patrol supervisor' },
    { call: '23', officer: 'Mercer', status: 'NO CONTACT', task: 'Does not answer' }
  ],
  // For trying things out: ?start=<place> goes straight there, as if this had already happened. other: every place not named here.
  direct: {
    other: { done: ['lost_contact'], call: 'welfare', clock: [1, 32], orders: [['12', { to: 'alder', task: 'Search', status: 'SEARCHING' }], ['21', { to: 'river', task: 'Search', status: 'SEARCHING' }]] },
    road: { done: ['lost_contact', 'on_the_way', 'backup_time'], call: 'welfare', clock: [1, 39], orders: [['12', { to: 'road', task: 'Backup for Unit 17', seconds: 75 }], ['21', { to: 'river', task: 'Search', status: 'SEARCHING', seconds: 60 }]] },
    county6: {
      done: ['lost_contact', 'on_the_way', 'backup_time', 'backup_near', 'backup_here', 'scene', 'plate', 'inside', 'hold', 'found_23', 'command_there'], call: 'county6', clock: [2, 5],
      orders: [['12', { to: 'road', task: 'Holding the scene, Route 9', seconds: 0 }], ['31', { to: 'county6', task: 'With the car of Unit 23', seconds: 0 }], ['40', { to: 'county6', task: 'Command, County Road 6', seconds: 0 }], ['21', { to: 'county6', task: 'Roadblock, County Road 6', seconds: 0 }]]
    }
  },
  // What is allowed. places: where the officer may drive (left out: anywhere); why: what the laptop says about the others.
  may: s => !s.call ? { leave: false, places: [], why: 'You are on patrol. Stay with the car until dispatch calls.' }
    : { leave: s.at === s.call.place, places: [s.call.place], why: 'You are on a call.' },
  calls: {
    welfare: {
      title: 'Officer Welfare Check', location: 'Route 9', place: 'road',
      text: 'Unit 23 does not answer radio or phone. Search Route 9 and report to dispatch.'
    },
    hold: {
      title: 'Search, Route 9', location: 'Route 9', place: 'road',
      text: 'The owner of the car, Emily Walker, is missing. Hold the scene with Unit 12. Sgt. Whelan (40) runs the search.'
    },
    standby: {
      title: 'Search, Unit 23', location: 'Route 9', place: 'road',
      text: 'Unit 31 found the car of Unit 23 on County Road 6. Unit 12 keeps the Walker car. Stand by for Sgt. Whelan.'
    },
    county6: {
      title: 'Search, Unit 23', location: 'County Road 6', place: 'county6',
      text: 'The car of Unit 23 is secured. A search line is out in the fields. Report to Sgt. Whelan.'
    }
  },
  // What there is to do, on the first page of the laptop. when: from when it is shown; done: ticked off; text may be a function of the facts.
  // It says what to do, never what will be found.
  tasks: [
    { when: s => !s.done('command_there') && s.done('lost_contact'), text: 'Go to Route 9', done: s => s.at === 'road' && !s.driving },
    { when: s => !s.done('command_there') && (s.at === 'road' || s.found() > 0), text: s => `Examine the car on the shoulder (${s.looked()} of 7)`, done: s => s.looked() >= 7 },
    { when: s => !s.done('command_there') && (s.found() > 0), text: 'Report the car to dispatch', done: s => s.told('scene') },
    { when: s => !s.done('command_there') && (s.told('scene')), text: s => s.seen('r_plate') ? 'Have dispatch run the plate' : 'Read the plate of the car', done: s => s.told('plate') },
    { when: s => !s.done('command_there') && (s.unit('12').at === 'road' && !s.told('plate')), text: 'Speak to Officer Cole', done: s => s.met('cole') },
    { when: s => !s.done('command_there') && (s.told('plate')), text: 'Tell Cole what dispatch said', done: s => s.asked('c_ran') },
    { when: s => !s.done('command_there') && (s.told('plate')), text: 'Report what is inside the car', done: s => s.told('inside') },
    { when: s => !s.done('command_there') && (s.done('hold')), text: 'Hold the scene with Officer Cole', done: s => s.done('found_23') },
    { when: s => !s.done('command_there') && (s.done('found_23')), text: 'Stand by for Sergeant Whelan', done: s => s.done('command_there') },
    { when: s => s.done('command_there'), text: 'Go to County Road 6', done: s => s.at === 'county6' && !s.driving },
    { when: s => s.done('command_there') && s.at === 'county6', text: 'Report to Sergeant Whelan', done: s => s.met('whelan') },
    { when: s => s.met('whelan'), text: 'Speak to Officer Boyd', done: s => s.met('boyd') },
    { when: s => s.met('whelan'), text: 'Speak to Officer Tran', done: s => s.met('tran') }
  ],
  // What can be looked at on Route 9 (points: road.js). name: on the prompt; note: in the notebook.
  clues: {
    r_door: { name: 'Look at the door', say: 'Wide open, and the seat is soaked.', note: 'The driver\'s door stands wide open, the light is on. The seat is soaked with rain.', place: 'Route 9' },
    r_key: { name: 'Look at the ignition', say: 'No key.', note: 'No key in the ignition.', place: 'Route 9' },
    r_phone: { name: 'Look at the cable', say: 'A charger, but no phone.', note: 'A charging cable, but no phone.', place: 'Route 9' },
    r_slip: { name: 'Read the receipt', say: 'Gas and Go, Mill Road, 23:38 tonight.', note: 'A receipt on the seat: Gas & Go, Mill Road, 23:38 tonight, twenty dollars in cash.', place: 'Route 9' },
    r_back: { name: 'Look at the back seat', say: 'A dry jacket and an umbrella.', note: 'A dry jacket and an umbrella were left in the back.', place: 'Route 9' },
    r_hood: { name: 'Touch the hood', say: 'Cold.', note: 'The hood is cold. The car has been here for hours.', place: 'Route 9' },
    r_plate: { name: 'Read the plate', say: 'JTK 4471.', note: 'An old saloon, plate JTK 4471.', place: 'Route 9' }
  },
  // What the officer can tell dispatch by himself (key T). The first one that `when` allows is offered; each only once.
  reports: [
    {
      id: 'scene', ask: 'Report the car', when: s => s.at === 'road' && s.found() > 0,
      steps: [
        { who: 'Unit 17', text: 'Dispatch, 17, one car on Route 9, door open, nobody inside.', voice: 'ch1_hale_scene' },
        { who: 'Dispatch', text: 'Copy, 17. Any sign of Unit 23?', voice: 'ch1_dispatch_sign' },
        { who: 'Unit 17', text: 'Negative.', voice: 'ch1_hale_nosign' },
        { who: 'Dispatch', text: 'Copy. Get me the plate.', voice: 'ch1_dispatch_giveplate' }
      ]
    },
    {
      id: 'plate', ask: 'Run the plate', when: s => s.at === 'road' && s.told('scene') && s.seen('r_plate'),
      steps: [
        { who: 'Unit 17', text: '17, run Juliet Tango Kilo, four four seven one.', voice: 'ch1_hale_plate' },
        { who: 'Dispatch', text: 'Stand by, 17.', voice: 'ch1_dispatch_standby' },
        { pause: 6 },
        { who: 'Dispatch', text: '17, registered to Emily Walker, Canal Street. No warrants, not stolen.', voice: 'ch1_dispatch_owner' },
        { note: { id: 'd_owner', text: 'JTK 4471 belongs to an Emily Walker, Canal Street. No warrants, not stolen.', who: 'Dispatch' } },
        { pause: 2.5 },
        { who: 'Dispatch', text: '17, be advised: Unit 23 ran that plate at 00:51.', voice: 'ch1_dispatch_already' },
        { note: { id: 'd_ran', text: 'Unit 23, Mercer, asked for the same plate at 00:51.', who: 'Dispatch' } },
        { who: 'Unit 17', text: 'Did he give a location?', voice: 'ch1_hale_here' },
        { who: 'Dispatch', text: 'Negative. Only the plate.', voice: 'ch1_dispatch_where' }
      ]
    },
    {
      id: 'inside', ask: 'Report what is in the car', when: s => s.at === 'road' && s.told('plate') && s.seen('r_key') && s.seen('r_phone') && s.seen('r_back'),
      steps: [
        { who: 'Unit 17', text: '17, no key, no phone, jacket left in the back.', voice: 'ch1_hale_inside' },
        { who: 'Dispatch', text: 'Copy. I have a number for Walker, trying it now.', voice: 'ch1_dispatch_number' },
        { pause: 7 },
        { who: 'Dispatch', text: '17, her phone rings. No answer.', voice: 'ch1_dispatch_rings' },
        { note: { id: 'd_rings', text: 'Emily Walker\'s phone rings, but nobody picks up.', who: 'Dispatch' } }
      ]
    }
  ],
  // The people of the chapter (talk.js, as in case.js). hello, again, bye and say may be functions of the facts.
  people: {
    cole: {
      name: 'Officer Cole', figure: 'cole', place: 'Route 9',
      hello: s => s.told('plate') ? ['Heard it. Mercer ran this same plate.']
        : s.told('scene') ? ['Heard your report. What do you need?']
        : s.found() ? ['You checked the car. What have we got?'] : ['Hale. What have we got?'],
      again: s => s.told('inside') && !s.asked('c_rings') ? ['Heard it. No answer on her phone.']
        : s.told('plate') && !s.asked('c_ran') ? ['Mercer ran this plate?']
        : s.told('scene') && !s.told('plate') ? ['Plate back yet?']
        : s.found() && !s.told('scene') ? ['Does dispatch have this?'] : ['Nothing new. Go ahead.'],
      scared: ['Hale. Holster that.'],
      shots: ['Shots fired? Was that you?'],
      bye: s => home.place.sent === 'cars' ? ['I\'ll check the car and the shoulder.'] : home.place.sent === 'woods' ? ['I\'ll stay on the tree line.'] : ['Back to it.'],
      after: place => { if (place.sent === 'cars') place.send('search'); },         // after the first talk he goes to work
      topics: [
        { id: 'c_empty', when: s => s.found() > 0 && !s.told('scene'), ask: 'Empty car, driver\'s door open.', say: ['Call it in. I\'ll look around it.'] },
        { id: 'c_plate', needs: ['r_plate'], when: s => s.told('scene') && !s.told('plate'), ask: 'Plate is JTK 4471.', say: ['Don\'t know it. Have dispatch run it.'] },
        { id: 'c_ran', when: s => s.told('plate'), ask: 'Mercer ran it at 00:51, no location.', say: ['He always gives a location.', 'Something kept him from it.'], note: 'Mercer always tells dispatch where he is. This time he did not.' },
        { id: 'c_found', when: s => s.done('found_23'), ask: 'Boyd found Mercer\'s car.', say: ['I heard. I\'ll keep this one, you go when he calls.'] },
        { id: 'c_owner', when: s => s.told('plate'), ask: 'Do you know an Emily Walker?', say: ['No. Canal Street is across town.'] },
        { id: 'c_rings', when: s => s.told('inside'), ask: 'Her phone rings, no answer.', say: ['Quiet a second.', '(You both listen. Only rain.)', 'Not here. Or it\'s on silent.'] },
        { id: 'c_mercer', ask: 'When did you last talk to Mercer?', say: ['At ten, signing out the cars.', 'He asked for the north side himself.'], note: 'Mercer asked for the north side himself tonight.' },
        { id: 'c_key', needs: ['r_key'], ask: 'The key is gone.', say: ['Then somebody took it along.'] },
        { id: 'c_back', needs: ['r_back'], ask: 'There is a dry jacket in the back.', say: ['In this rain? Then it was quick.'] },
        { id: 'c_hood', needs: ['r_hood'], ask: 'The engine is cold.', say: ['So it was here before Mercer went quiet.'] },
        { id: 'c_slip', needs: ['r_slip'], ask: 'It was on Mill Road at 23:38.', say: ['The gas station. Somebody may remember it.'] },
        { id: 'c_woods', often: true, when: s => home.place.sent !== 'woods' && s.found() > 0, ask: 'Check the tree line.', say: ['Copy. As far as the fence.'], then: place => place.send('woods') },
        { id: 'c_cars', often: true, when: s => home.place.sent === 'woods', ask: 'Come back to the car.', say: ['Copy.'], then: place => place.send('search') }
      ]
    },
    whelan: {
      name: 'Sergeant Whelan', figure: 'whelan', place: 'County Road 6',
      hello: ['Hale. Stay outside the tape.'], again: ['Go ahead.'], bye: ['Keep your radio on.'],
      scared: ['Holster that, Hale. Now.'], shots: ['Who fired? Hale?'],
      topics: [
        { id: 'w_orders', ask: 'Where do you want me?', say: ['Here, until the grid is set.', 'Check in with Boyd and Tran.'] },
        { id: 'w_line', ask: 'Who is out in the field?', say: ['Fire department and volunteers.', 'One line, arm\'s length, up and back.'] },
        { id: 'w_mercer', ask: 'Any word on Mercer?', say: ['Not yet. We keep going.'] },
        { id: 'w_walker', ask: 'And Emily Walker?', say: ['Same search. Cole holds her car.'] }
      ]
    },
    boyd: {
      name: 'Officer Boyd', figure: 'boyd', place: 'County Road 6',
      hello: ['Hale. That\'s Mercer\'s car.'], again: ['Still nothing.'], bye: ['I\'ll stay with it.'],
      scared: ['Easy, Hale. Put it away.'], shots: ['Was that you?'],
      topics: [
        { id: 'b_touch', ask: 'Did you touch anything?', say: ['No. Taped it off and called it in.'] },
        { id: 'b_you', ask: 'You all right?', say: ['I\'d be better if he was standing here.'] }
      ]
    },
    tran: {
      name: 'Officer Tran', figure: 'tran', place: 'County Road 6',
      hello: ['Road\'s closed on this end.'], again: ['All quiet here.'], bye: ['Watch your step out there.'],
      scared: ['Gun down, Hale.'], shots: ['Shots! Where?'],
      topics: [
        { id: 't_cars', ask: 'Any traffic?', say: ['None since I got here.'] },
        { id: 't_corn', ask: 'What about the corn?', say: ['Nobody goes in until we have more people.', 'I walk the edge.'] }
      ]
    }
  },
  events: [
    {
      id: 'lost_contact', after: 25, when: s => s.inCar,
      steps: [
        { who: 'Dispatch', text: 'Unit 23, status check.', voice: 'ch1_dispatch_status' },
        { pause: 4 },
        { who: 'Dispatch', text: '23, do you copy?', voice: 'ch1_dispatch_copy' },
        { pause: 5 },
        { who: 'Unit 12', text: 'Dispatch, any word from 23?', voice: 'ch1_unit12_word' },
        { who: 'Dispatch', text: 'Negative. No response on radio or phone.', voice: 'ch1_dispatch_negative' },
        { pause: 3 },
        { who: 'Dispatch', text: 'All units, we are starting a search for Unit 23. Unit 12, take Alder Street.', voice: 'ch1_dispatch_search' },
        { order: '12', to: 'alder', task: 'Search', status: 'SEARCHING' },
        { who: 'Unit 12', text: 'Copy. On my way.', voice: 'ch1_unit12_copy' },
        { who: 'Dispatch', text: 'Unit 21, the river road.', voice: 'ch1_dispatch_river' },
        { order: '21', to: 'river', task: 'Search', status: 'SEARCHING' },
        { who: 'Unit 21', text: '21 copies.', voice: 'ch1_unit21_copy' },
        { pause: 3 },
        { who: 'Dispatch', text: 'Unit 17, are you available?', voice: 'ch1_dispatch_available' },
        { answer: 'Answer the radio', who: 'Unit 17', text: 'Available. Go ahead, Dispatch.', voice: 'ch1_hale_available', again: 14 },
        { who: 'Dispatch', text: 'You are the closest available unit to Route 9. That is your search area. Welfare check on Unit 23. Let me know what you find.', voice: 'ch1_dispatch_closest' },
        { call: 'welfare' }
      ]
    },
    {                                                        // the others search too while he is on his way
      id: 'on_the_way', after: 0.3, when: s => s.driving && s.done('lost_contact'), chatter: true,
      steps: [
        { order: '12', to: 'road', task: 'Backup for Unit 17' },
        { pause: 2.5 },
        { who: 'Dispatch', text: 'Unit 12, forget Alder Street. Back up 17 on Route 9.', voice: 'ch1_dispatch_backup' },
        { who: 'Unit 12', text: 'Copy. On my way.', voice: 'ch1_unit12_backup' },
        { either: [
          { when: s => s.unit('21').at === 'river', who: 'Unit 21', text: 'River road, nothing here.', voice: 'ch1_unit21_nothing' },
          { who: 'Unit 21', text: 'Dispatch, 21. Still on my way to the river road.', voice: 'ch1_unit21_way' }
        ] },
        { pause: 1 },
        { who: 'Dispatch', text: 'Unit 23, radio check.', voice: 'ch1_dispatch_check' }
      ]
    },
    {                                                        // however long the drives were: a minute or so alone, then 12 is there
      id: 'backup_time', after: 0, first: 3, chatter: true, when: s => s.at === 'road' && !s.driving && s.done('on_the_way'),
      late: s => s.unit('12').at === 'road',
      steps: [{ order: '12', to: 'road', task: 'Backup for Unit 17', seconds: 65 }]
    },
    {                                                        // the second car comes up the road (arrival.js shows it)
      id: 'backup_near', after: 0, first: 1, chatter: true,
      // While Hale is there he hears it when 12 is in sight; anywhere else half a minute before it arrives.
      when: s => s.unit('12').to === 'road' && (s.at === 'road' && !s.driving ? s.sees('12') || s.unit('12').left < 7 : s.unit('12').left < 30),
      late: s => s.unit('12').at === 'road',
      steps: [{ either: [
        { when: s => s.at === 'road' && !s.driving && s.sees('12') && s.fromCar < 14, who: 'Unit 12', text: '17, I see your lights. Right behind you.', voice: 'ch1_unit12_near' },
        { who: 'Unit 12', text: 'Dispatch, 12. I\'m approaching Route 9.', voice: 'ch1_unit12_approach' }
      ] }]
    },
    {
      id: 'backup_here', after: 3, first: 1, when: s => s.unit('12').at === 'road' && !s.driving, chatter: true,
      late: s => ['c_mercer', 'c_empty', 'c_plate', 'c_ran'].some(s.asked),                    // they have long been talking
      steps: [
        { either: [
          { when: s => s.at === 'road', who: 'Unit 12', text: 'Dispatch, 12 on scene with 17.', voice: 'ch1_unit12_scene' },
          { who: 'Unit 12', text: 'Dispatch, 12 on scene, Route 9.', voice: 'ch1_unit12_alone' }
        ] },
        { who: 'Dispatch', text: 'Copy, 12.', voice: 'ch1_dispatch_scene' }
      ]
    },
    {                                                        // both know what there is to know here: the end of this part
      id: 'hold', after: 3, first: 2, when: s => s.at === 'road' && !s.driving && s.unit('12').at === 'road' && s.told('plate') && s.asked('c_ran'), chatter: true,
      steps: [
        { who: 'Dispatch', text: '17, 12, hold the scene. Emily Walker is now listed as missing.', voice: 'ch1_dispatch_hold' },
        { note: { id: 'd_missing', text: 'Emily Walker, the owner of the car, is listed as missing.', who: 'Dispatch' } },
        { order: '12', to: 'road', task: 'Holding the scene, Route 9' },
        { order: '40', to: 'patrol', task: 'Command, search for Unit 23', status: 'ON SCENE', seconds: 120 },
        { order: '31', to: 'county6', task: 'Search, County Road 6', status: 'SEARCHING', seconds: 90 },
        { who: 'Sgt. Whelan', text: '40, I have the search. 31, take County Road 6.', voice: 'ch1_sgt_search' },
        { who: 'Unit 31', text: '31 copies, en route.', voice: 'ch1_unit31_copy' },
        { who: 'Sgt. Whelan', text: '17, nobody goes into those woods until I say so.', voice: 'ch1_sgt_woods' },
        { who: 'Unit 17', text: '17 copies, holding.', voice: 'ch1_hale_hold' },
        { call: 'hold' }
      ]
    },
    {                                                        // another crew finds Mercer's car; Hale hears it on Route 9
      id: 'found_23', after: 8, first: 3, when: s => s.done('hold') && s.unit('31').at === 'county6' && s.at === 'road' && !s.driving,
      steps: [
        { who: 'Unit 31', text: '31 to 40. I have Unit 23\'s car, County Road 6.', voice: 'ch1_unit31_found' },
        { order: '31', to: 'county6', task: 'With the car of Unit 23' },
        { who: 'Sgt. Whelan', text: 'Is Mercer with it?', voice: 'ch1_sgt_mercer' },
        { who: 'Unit 31', text: 'Negative. No sign of him.', voice: 'ch1_unit31_nosign' },
        { note: { id: 'd_found23', text: 'Boyd found Mercer\'s patrol car on County Road 6. Mercer is not there.', who: 'Unit 31' } },
        { order: '40', to: 'county6', task: 'Command, County Road 6', seconds: 120 },
        { who: 'Sgt. Whelan', text: 'Touch nothing, 31. I\'m on my way.', voice: 'ch1_sgt_way' },
        { pause: 1.5 },
        { who: 'Sgt. Whelan', text: '12, stay with the Walker car. 17, stand by for me.', voice: 'ch1_sgt_standby' },
        { who: 'Unit 12', text: '12 copies.', voice: 'ch1_unit12_stay' },
        { who: 'Unit 17', text: '17 copies, standing by.', voice: 'ch1_hale_standby' },
        { call: 'standby' }
      ]
    },
    {                                                        // the sergeant sends for Hale; what follows on County Road 6 is not written yet
      id: 'command_there', after: 2, when: s => s.done('found_23') && s.unit('40').at === 'county6', chatter: true,
      steps: [{ who: 'Sgt. Whelan', text: 'Dispatch, 40 on scene with 31, County Road 6.', voice: 'ch1_sgt_scene' },
        { order: '21', to: 'county6', task: 'Roadblock, County Road 6', seconds: 90 },
        { pause: 2 },
        { who: 'Sgt. Whelan', text: '17, leave Route 9 to 12 and come to me.', voice: 'ch1_sgt_come' },
        { who: 'Unit 17', text: '17 copies, en route.', voice: 'ch1_hale_enroute' },
        { call: 'county6' }]
    }
  ]
};
