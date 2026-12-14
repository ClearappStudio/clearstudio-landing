// Short editions share the original images and chapter numbers. The reader can
// change the length of the essay while keeping the current example in view.
const text=(part,title,body)=>({part,title,body:[body]})
const plate=(part,title,body,art,alt)=>({...text(part,title,body),kind:'plate',art,alt})
const end=(part,title)=>({part,kind:'quote',title,body:[]})
export const stories={
  bloom:[
    {part:0,body:['We made four rooms in search of a feeling. The fifth image let the walls go.']},
    text(3,'A room in coral and yellow.','The eye finds the opening first, then the pool of sunlight on the floor. We wanted visitors to feel the warmth before they recognised the room.'),
    text(4,'Where does the wall end?','Light spills past the opening. The hard edge begins to soften, and for the first time the colour seems to hold the room together.'),
    text(5,'A small pink centre.','One patch of pink changes the temperature of the whole image. The eye comes to rest there.'),
    text(6,'Almost there.','The fourth study glowed. It also left the viewer very little space. We put it aside and went back to the original question.'),
    text(8,'The room opens.','A fold of coral crosses a wash of blue. The light can come from anywhere now. There is room to decide where to look.'),
    end(11,'The fifth image showed us what the first four had been trying to find.')
  ],
  prisma:[
    {part:0,body:['Your account says €2,400. How much of it can you use?']},
    text(1,'One balance, several plans.','The electricity bill is due on Monday. You have already put money aside for a trip. Both amounts still appear in the balance.'),
    text(3,'What is left?','In this example, the next decision is about €400. The rest already has a purpose.'),
    text(2,'Look beyond this month.','An annual payment can make an ordinary month look expensive. Set it in the context of a year and you can see it coming.'),
    text(6,'A private routine.','Bring in a file, check the categories and see what changed. PRISMA keeps that work on your iPad.'),
    end(7,'What do you want to make room for next?')
  ],
  daylight:[
    {part:0,body:['A meeting ends. You know when the next one starts. Where does the thought you just had belong?']},
    text(2,'The margin has a purpose.','On paper, a name or a half-formed idea can sit beside an appointment until you know what to do with it. We wanted to keep that freedom.'),
    text(3,'One page for the day.','Your notes sit alongside the appointments and tasks that gave rise to them.'),
    text(5,'When a note grows.','Link a longer note to the meeting, or turn a few handwritten words into a task. You can decide after you write.'),
    end(7,'A little room for the day as it actually unfolds.')
  ],
  book:[
    {part:0,body:['Two weeks away from a project. You open the latest file. How did the team get here?']},
    text(1,'The missing conversation.','The launch plan still looks familiar. The decision to run a smaller pilot is buried in a meeting note, and the reason is in a technical review.'),
    {part:5,title:'A pilot for five.',body:['','The original plan called for a wider launch. Capacity tests are still under way.','Start with five customers.','Agree on a measure of success before sending invitations.']},
    text(6,'Show the evidence.','If software connects a decision to a conversation, we should be able to inspect the source and correct the connection.'),
    end(8,'When you return to your work, what would help you pick up the thread?')
  ],
  arrival:[
    {part:0,body:['Eight works. One question. How do you give a visitor time to look?']},
    plate(1,'Begin at a threshold.','A band of light draws you through a dark opening. Arrival gave us a way to enter the exhibition.','arrival','Sunlight entering through a narrow opening.'),
    plate(3,'Let the walls recede.','In Open Sky, a single wall remains. By the time the visitor reaches North, the horizon carries the room.','open-sky','One wall opening onto a distant horizon.'),
    text(4,'A different frame.','Moving the same work from a wide display to a phone changes where the eye lands. We composed each version around the light.'),
    text(7,'Leave the room quiet.','The digital edition waits at the exit. In the exhibition, the only decision is how long to stay.'),
    end(8,'The space between two images is part of the exhibition.')
  ],
  studio:[
    {part:0,body:['How much of our attention goes into finding the work we were doing a moment ago?']},
    text(1,'The cost of returning.','We remember the conversation that changed a project. Finding the note, the file and the next decision can still take half a morning.'),
    plate(3,'Start with a question.','What happens to the thoughts in the margin of a schedule? That question became Daylight. Others have turned into a book and an exhibition.','day','A day in the Daylight planner, with room in the margin.'),
    text(4,'What earns its place?','A colour can make the next action easier to find. A pause can give an image longer to stay with you. Both deserve space when they help.'),
    end(6,'Clear Studio is small by design and wide in its curiosity.')
  ]
}

export function abridge(scenes,art){
  const edits=stories[art]
  const root=scenes[0].path
  return edits.map((edit,i)=>({
    ...scenes[edit.part],...edit,short:true,last:i===edits.length-1,
    path:root+(i?'/story-'+edit.part:'')
  }))
}
