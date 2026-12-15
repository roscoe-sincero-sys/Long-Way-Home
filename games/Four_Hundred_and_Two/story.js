const rituals=[
['Tend the Cherokee Wax beans','Restore two points of energy.','leaf'],
['Walk the garden wall','Forty lengths. Gain a hint during the exchange.','walk'],
['Mark the seed packet','Keep a dated record in pencil.','tally'],
['Outline the field guide','Keep a page of your own work.','book']]
const memories=[
['I pinch the stem above the first pair of leaves. There’s a tiny new pair folded between them.','The table is twenty-two feet long. I measured it with my stride on the third day. I chose the far end.','The paper gives under my pencil. A hundred and twelve. I count again from the fold.','I have no paper to spare. I put the names of the plants in order in my head, starting with the sedge.'],
['I leave the crooked pods for seed. The straight ones go into the pot. I eat every one.','At the turn I touch a chip in the stone. Forty times. My feet know the distance to Esther’s porch.','I write what I ate beside today’s stroke. Beans, lime, an orange I peeled myself.','I rehearse a page on the difference between a seed someone gives you and a seed you save.'],
['A black feather beside the row. Luke has learned to leave the hulls for me.','On the thirty-sixth length I catch myself waiting for the kettle to whistle in the cabin. For four lengths I let it.','January is here after all. Thirty-one strokes. I thought I had lost a month.','I lay out a calendar of flowering times in my head. The sedge belongs to a particular week in June.'],
['Water beads on the leaves and runs down to the roots. The sound takes me back to the float under Walter’s boots.','I count the gates on my mile. One. I count the handles on my side. None.','The packet has a soft spot where my thumb goes. I turn it over and write the word outside.','For the first time I open one of his books. There’s room beside the printed lines for a drawing of a leaf.'],
['Luke takes a seed and looks me straight in the eye. I laugh. I’d forgotten how easy it could be.','Esther’s porch would be here. I turn and do a forty-first length for the walk back to the road.','I write Walter’s name beside the mark. The float, the thermos, the plane. I can still smell the coffee.','I rule two columns in the margin. Tongass on the left. Creek Nation on the right. A book I want to write for myself.'],
['He sent a new watering can. I mend the split in the old handle with a strip of my shirt.','Luke waits on the wall for bread. When it’s gone, he goes too. I watch the whole flight.','I mark the day. Underneath, I list the names of people I want to call in the first hour.','Beside a drawing I leave a blank for the Lingít name. Esther will have to check it. Her name goes beside mine.'],
['A branch has climbed the wrong side of the frame. I cut the twine and let it find the sun.','I stand on tiptoe. Beyond the wall, one boat crosses east to west. I follow it with my eyes until it disappears.','I count the days twice. Then I count how often the man at the gate has changed.','In the back of a book of poems I sketch a map to the estuary. I draw the way out first.'],
['The beans are small enough to eat raw. I leave a handful under the leaves for the man who works by the generator.','I retrace the steps from the hedge. Hank stood here. I could see the pale groove where Ray’s ring sat against his palm.','I press the pencil hard. Beside last night’s stroke I draw a little circle for the ring. Someone came.','I write down what I told Hank, word for word. The pencil nearly breaks on the word fighting.'],
['A pod splits as I pick it. I put six seeds in my pocket. I want to see what they’ll do in other soil.','There are boats on the water. On my last turn, a voice carries over the wall. Someone outside knows my name.','I find space for one more line. Four hundred and two. The pencil has worn down to the length of my thumbnail.','I loosen the pages from the bindings and fold them once. I have a manuscript. It fits inside my shirt.']]
const chapters=[
{
day:112,name:'The long table',dawn:'At seven this morning the glass is already hot. A book lies at the far end of the table. He’s left a new one there every night.',
open:'They built a nation out of paper at New Echota. I built mine out of contracts and patents. Ray inherited a name. What has he built?',
hint:'He wants me to rank two men. Neither of them gets to decide where I belong.',
a:['“A life. A small one. With me in it.”','Then where is he? A hundred and twelve days and he hasn’t found you.','“You hid me. Now you’re offering the hiding place as proof he doesn’t care.”','“His brother runs search and rescue. Give him time.”','He asks how much time. I nearly give him a number.'],
b:['“Read that constitution again. Who was it written to protect?”','A people who wanted to determine their own future. We have that much in common, surely.','“Then let me determine mine. Unlock the door.”','“You’re a beautiful reader, Ravin. You know the words.”','He takes the compliment and opens the book again.'],
key:2,special:'“I’ve marked each day you kept me here. Which one did I choose?”',after:'He closes the constitution over his finger. The silk bookmark hangs loose.',echo:'He left the book. I left it unopened.'},
{
day:154,name:'What a gift costs',dawn:'A fresh box from the seed catalog is waiting at the kitchen door. He has underlined the name of the variety in red.',
open:'You eat from the garden I gave you. There’s a little trust in that, even if you won’t say so.',
hint:'What do I trust when I eat a bean? The answer is in my hands.',
a:['“I grew what I ate.”','With seed I ordered. You accepted something from me after all.','“I accepted seed. How did you get from there to my company?”','“I could grow more with a longer row.”','He promises another bed. I hear myself bargaining for dirt.'],
b:['“Do you remember why you sent the seeds?”','You’d gone six days without eating. I couldn’t watch you starve.','“You could have driven me to the dock.”','“So you do remember.”','He describes the six days as if he were the one who went hungry.'],
key:0,special:'“I know what went into this soil. That’s what I trust.”',after:'His eyes drop to the small crescent of dirt under my nail.',echo:'I saved seed for a garden somewhere else.'},
{
day:185,name:'The missing month',dawn:'Somehow it’s February. I remember the first week of January. The rest of it has gone soft at the edges.',
open:'You’ve stopped asking what day it is. I think you’re beginning to feel at home.',
hint:'He’s treating a question I stopped asking as an answer I gave him.',
a:['“When did you last hear me ask?”','I couldn’t say. It’s been so peaceful lately.','“You can’t remember either. What does your silence mean?”','“It has been quieter.”','He smiles as though quiet were something we had agreed on.'],
b:['“Tell me what you think home feels like.”','A place where tomorrow is certain. Where you know who will come through the door.','“At home I decide who comes through the door.”','“I know exactly when you’ll come.”','He calls that the beginning of a tradition.'],
key:2,special:'“Thirty-one strokes for January. I stopped asking because I know.”',after:'He studies the back of the packet as if he’s just discovered a second calendar.',echo:'January is mine again.'},
{
day:205,name:'The length of a mile',dawn:'The mark on the wall fits the heel of my hand. I can walk the whole length with my eyes shut now.',
open:'I’ve told the men to give you the whole garden. You can go anywhere you like in it.',
hint:'He’s chosen the boundary in advance. Ask who gets to move it.',
a:['“How far do you think I walk in a day?”','A mile, they tell me. You’ve got more room than most people in a city.','“A mile from our cabin gets me to Esther’s. A mile here gets me to this chair.”','“Tell them it’s a little over a mile.”','He offers to have the path measured.'],
b:['“I’d like to walk down to the sea.”','Of course. I’ll have someone take you in the morning.','“Can I go alone, without telling you?”','“How early?”','He starts making arrangements before I can finish.'],
key:1,special:'“One gate. No handle on my side. Tell me again where I can go.”',after:'He turns toward the gate. For once he sees it from my chair.',echo:'Forty lengths to Esther’s porch.'},
{
day:223,name:'Room in the margins',dawn:'A book lies open where I left it. Yesterday I wrote three lines in the margin. This morning I know what the fourth should be.',
open:'You’ve finally opened my books. I knew if I found the right one we’d begin to understand each other.',
hint:'He saw an open book. Everything after that is his invention.',
a:['“What was on the page?”','The founding of Decagon. It’s the chapter I’m proudest of.','“I meant what I wrote there. Did you even notice?”','“How long did it take to write?”','I lose a quarter of an hour to the history of his first company.'],
b:['“I’ve been working.”','Then let me build you a laboratory. You could do the work of a lifetime here.','“I need colleagues who can tell me I’m wrong. Could they leave?”','“There are specimens I’d need.”','He writes down the word specimens.'],
key:3,special:'“You could take every printed word away. My field guide would still be here.”',after:'I turn the book sideways. For the first time he has to lean forward to read.',echo:'I know what I want to do when I get out.'},
{
day:270,name:'The name on the cover',dawn:'The crow I call Luke has learned the sound of the kitchen latch. He comes for bread and stays exactly as long as he likes.',
open:'Let me publish your guide. Your name alone on the cover. Anything you ask for, in any language.',
hint:'He can pay a printer. Whose permission can’t he buy?',
a:['“Who would check the names?”','I can hire the best translators in the country.','“Esther taught me those names. She decides what she wants in print.”','“How many languages could you manage?”','He counts on his fingers. He has a man for everything.'],
b:['“And if I take the book to another publisher?”','Why would you? I can give you everything they can.','“You still haven’t answered whether I can take it out of here.”','“Their paper might be better.”','By dessert he has samples on the way.'],
key:3,special:'“Look at the blank beside this plant. It stays blank until Esther says otherwise.”',after:'He turns a page, then turns it back. He’s looking for her name.',echo:'I left room for another voice.'},
{
day:315,name:'An open window',dawn:'A storm took a pane out of the potting shed. By breakfast two men have fitted a new one. There’s a single feather inside.',
open:'You call that bird Luke. You feed him every morning. You know he’ll come back. Is it so different, what I hope for?',
hint:'There’s a part of the bird’s day that Ravin has left out.',
a:['“What does Luke do after breakfast?”','He goes wherever he pleases. He always comes back to you.','“Suppose I shut him in. How would I know if he’d come back?”','“Only because I save him bread.”','He says he can be patient about what I come back for.'],
b:['“Hope is a private thing.”','Then let me have mine. Surely that costs you nothing.','“Your hope has a payroll. I can see two of them at the gate.”','“I have hopes too.”','He asks me to name them. I almost tell him something I want to keep.'],
key:1,special:'“I watched him fly until I couldn’t see him. Try letting me do that.”',after:'Outside, the wall is empty. He waits for the bird longer than I do.',echo:'I watched the horizon long after Luke was gone.'},
{
day:349,name:'The nearer chair',dawn:'Last night a man named Hank came out of the hedge carrying Ray’s wedding ring. I sent him back with a message. I don’t know yet if he made it.',
open:'A man swam across the strait to find you. Your husband tells the press he trusts the process. Those are his exact words.',
hint:'For once Ravin has brought me news. What does he have to know to make this argument?',
a:['“A man swam across the strait?”','Don’t pretend you didn’t meet him. He’s back on the mainland by now.','“Thank you. I needed to know he got there.”','“How did he get away?”','He gathers the papers. He knows what I’m listening for now.'],
b:['“Read the rest of the statement.”','Our family asks for privacy. There. What more do you need to hear?','“You have every word he said in public. Where’s the record of what he did in private?”','“He’s never been good with reporters.”','For a moment I’m defending Ray to the man who took me.'],
key:2,special:'“Ray’s ring made it here. Show me where that appears in your clippings.”',after:'He pulls the chair beside mine out another inch. I make him wait.',echo:'A message has crossed the water.'},
{
day:402,name:'The boats',dawn:'Boats before breakfast. By afternoon Vernon is on the phone. He tells me two people died coming across the water for me. Darnell Osceola. Ruth Whitebird. I say their names slowly.',
open:'You asked me what the boats were. You were curious. That’s how it starts. Give me one more day.',
hint:'My question was about the people outside. He’s trying to make it about him.',
a:['“Who did you think I was looking for?”','You turned to me, Sage. I was the one you asked.','“You were standing between me and the window.”','“I didn’t know who else to ask.”','He tells Vernon that I turn to him when I’m afraid.'],
b:['“What would tomorrow change?”','You’ve been listening to gunfire. Tomorrow you’ll be calm. You’ll be yourself again.','“I was calm yesterday. What did I tell you yesterday?”','“I am calm.”','He asks why my hands are shaking. I put them flat on the table.'],
key:2,special:'“I’ve put down a line for every answer. Find me a single one that changed.”',after:'Vernon’s voice comes through the phone. “Ask her, Ravin. With me listening.”',echo:'The door is open.'}]
const callbacks=[
null,
[0,'“You read me a constitution about self-government. Does mine end at the vegetable bed?”'],
[1,'“You mistook eating for trust. Now you’re mistaking quiet for happiness.”'],
[0,'“You asked what Ray built. A door I could open from either side.”'],
[2,'“When I stopped asking the date, you decided I was home. Now you’ve decided what I’m reading.”'],
[4,'“You got the subject of my book wrong. Now you’d like to choose who reads it?”'],
[3,'“Remember the mile to Esther’s porch? Luke can go the whole distance.”'],
[4,'“You saw an open book and missed everything I wrote. You’re doing it again with those papers.”'],
[7,'“Yesterday you brought me every word Ray said. Today, with your brother listening, repeat one word I’ve said.”']
]
