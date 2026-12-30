// Headings repeat a word in the reading, except that Constellation introduces
// Orion in Amos 5:8. Brackets select words for the youngest listeners.
// Separate selections are joined with an ellipsis.
// A vertical bar is a suggested line break. Neither mark appears in the book.
const readings = [
  {
    word: 'See', firstWord: 'Moon', night: true,
    art: '01-consider',
    alt: 'Five stars shine around a golden crescent moon above the blue hills.',
    quote: 'When I see Your heavens …|[The moon and the stars] …|What is man that You remember him …?',
    ref: 'Psalm 8:3–4', shortRef: 'Psalm 8:3', edition: 'LSB',
    pause: 'Trace the curve of the moon. The One who made it remembers you.'
  },
  {
    word: 'Stretches',
    art: '02-stretch',
    alt: 'Clouds arch like a tent over a winding river, green fields and a little red-roofed house.',
    quote: '[He stretches out the heavens] …|like a tent to live in.',
    ref: 'Isaiah 40:22', edition: 'CSB',
    pause: 'Stretch your arms over your head. How wide is the sky over our little house?'
  },
  {
    word: 'Look',
    art: '03-look',
    alt: 'A sparrow leans toward two hungry chicks with a seed in its beak. A ladybug sits on a leaf.',
    quote: '[Look at the birds] …|your heavenly Father feeds them.',
    ref: 'Matthew 6:26', edition: 'LSB',
    pause: 'Point to the hungry beaks. At your next snack, thank your heavenly Father for feeding you.'
  },
  {
    word: 'Wildflowers', firstWord: 'Grow',
    art: '04-wildflowers',
    alt: 'A bee hovers over open yellow wildflowers beside a bud and little blue blooms.',
    quote: '[Consider how the wildflowers grow] …|not even Solomon …|was adorned like one of these.',
    ref: 'Luke 12:27', edition: 'CSB',
    pause: 'Cup your hands like a bud. Open them slowly, one petal at a time.'
  },
  {
    word: 'Shadow',
    art: '05-shadow',
    alt: 'A lamb walks beside its mother out of a long tree shadow and into a patch of sunlight.',
    quote: 'Even though I walk through|[the valley of the shadow of death],|I fear no evil, for [You are with me] …',
    ref: 'Psalm 23:4', edition: 'LSB',
    pause: 'Find the little lamb in the shadow. Whisper the last four words to God.'
  },
  {
    word: 'Eyes', firstWord: 'Help',
    art: '06-eyes',
    alt: 'A child in a yellow sweater looks up at two mountain peaks shining in the morning light.',
    quote: 'I lift my eyes toward the mountains …|[My help comes from the LORD],|the Maker of heaven and earth.',
    ref: 'Psalm 121:1–2', shortRef: 'Psalm 121:2', edition: 'CSB',
    pause: 'Look up together. Where do you need God’s help today?'
  },
  {
    word: 'Name', night: true,
    art: '07-heavens',
    alt: 'A ribbon of starlight sweeps across a dark sky above the treetops.',
    quote: 'Lift up your eyes on high …|[He calls them all by name] …|Not one of them is missing.',
    ref: 'Isaiah 40:26', edition: 'LSB',
    pause: 'Point to one bright star. God calls the stars by name. Say your child’s name softly.'
  },
  {
    word: 'Earth', night: true,
    art: '08-earth',
    alt: 'The round blue earth hangs in the dark, its oceans streaked with white clouds.',
    quote: '[He … hangs the earth on nothing.]',
    ref: 'Job 26:7', edition: 'LSB',
    pause: 'Draw a big circle in the air. Where is the string holding up the earth?'
  },
  {
    word: 'Waves',
    art: '09-waters',
    alt: 'A wave curls up a sandy beach. Its foam stops just shy of a pink shell.',
    quote: '“You may come this far, but no farther …|[your proud waves stop here]”',
    ref: 'Job 38:11', edition: 'CSB',
    pause: 'Slide a finger along the wave. Stop at the foam. Can you find the shell?'
  },
  {
    word: 'Constellation', firstWord: 'LORD', night: true,
    art: '10-constellations',
    alt: 'Three bright stars line up in Orion’s belt. A small cluster sparkles above a snowy valley.',
    quote: 'The one who made|the Pleiades and Orion …|[the LORD is his name].',
    ref: 'Amos 5:8', edition: 'CSB',
    pause: 'Find three stars in a row. They’re part of a constellation called Orion. Who made them?'
  },
  {
    word: 'Sun',
    art: '11-sun',
    alt: 'Two swallows fly over golden fields. The sun shines on the river and the little house.',
    quote: '[the sun to rule by day],|His faithful love endures forever.',
    ref: 'Psalm 136:8', edition: 'CSB',
    pause: 'Find the sun. Take turns reading the two lines on the whole page.'
  },
  {
    word: 'Moon', night: true,
    art: '12-moon',
    alt: 'Two rabbits watch the full moon cast a silver path down the river beside the little house.',
    quote: '[the moon and stars to rule by night].|His faithful love endures forever.',
    ref: 'Psalm 136:9', edition: 'CSB',
    pause: 'Find the house again. In the longer reading, which words stayed the same?'
  },
  {
    word: 'Dark', night: true,
    art: '13-dark',
    alt: 'A child sleeps beside a toy lamb under a starry quilt. A little house-shaped lamp glows nearby.',
    quote: '[Even the darkness is not too dark for You],|And the night is as bright as the day …',
    ref: 'Psalm 139:12', edition: 'LSB',
    pause: 'Look for stars on the quilt and outside the window. Try this verse at bedtime.'
  },
  {
    word: 'Stars', night: true,
    art: '14-stars',
    alt: 'A galaxy curls around a golden center. Tiny lights fill its great blue and rose-colored arms.',
    quote: '[He determines the number of the stars] …|He calls them each by name.',
    ref: 'Psalm 147:4', edition: 'BSB',
    pause: 'Start counting stars. When you lose count, listen again to what God can do.'
  },
  {
    word: 'Light', night: true,
    art: '15-light',
    alt: 'Light breaks through blue darkness and turns the tips of the waves to gold.',
    quote: 'And God said, “[Let there be light],”|and there was light.',
    ref: 'Genesis 1:3', edition: 'BSB',
    pause: 'Cover the picture with your hands. Slowly uncover it as you read the last line.'
  },
  {
    word: 'Wisdom', firstWord: 'Made', night: true,
    art: '16-wisdom',
    alt: 'A whale and calf swim together among tiny golden fish, turtles, jellyfish and coral.',
    quote: '[In wisdom You have made them all] …|the earth is full of Your creatures.',
    ref: 'Psalm 104:24', edition: 'BSB',
    pause: 'Find a very big creature and a very small one. Thank God for both.'
  },
  {
    word: 'Beginning', firstWord: 'Word', night: true,
    art: '17-beginning',
    alt: 'A ringed planet and two small moons catch the light of a distant sun.',
    quote: '[In the beginning was the Word],|and the Word was with God,|and the Word was God.',
    ref: 'John 1:1', edition: 'LSB',
    pause: 'Listen for “the Word” three times. John is telling us about Jesus. Look ahead to page 26.'
  },
  {
    word: 'Present', firstWord: 'God', night: true,
    art: '18-present',
    alt: 'Rain falls beyond the porch. A mother holds her child close where it is warm and dry.',
    quote: '[God is our refuge and strength],|A very present help in trouble.',
    ref: 'Psalm 46:1', edition: 'LSB',
    pause: 'Tap out the rain on your knee. Where can the little one rest during the storm?'
  },
  {
    word: 'With you',
    art: '19-with-you',
    alt: 'A father and a child in red boots walk hand in hand through puddles after the rain.',
    quote: '… [I am with you always],|even to the end of the age.',
    ref: 'Matthew 28:20', edition: 'LSB',
    pause: 'Jesus gave his followers this promise. Say it again as you step out the door together.'
  },
  {
    word: 'Trust',
    art: '20-brave',
    alt: 'A child in red boots tries a step on a little bridge. Dad waits with an open hand.',
    quote: 'When I am afraid,|[I put my trust in You.]',
    ref: 'Psalm 56:3', edition: 'BSB',
    pause: 'Take one tiny step together. You can tell God when you feel afraid.'
  },
  {
    word: 'Hold',
    art: '21-hold',
    alt: 'A little hand in a yellow sleeve curls around one of Dad’s fingers.',
    quote: '[You have taken hold|of my right hand.]',
    ref: 'Psalm 73:23', edition: 'LSB',
    pause: 'Offer your hand and wait. Your child might take it, point, or simply look.'
  },
  {
    word: 'Seek',
    art: '22-seek',
    alt: 'A smiling shepherd carries a lost lamb home across his shoulders. The flock is far behind.',
    quote: 'For the Son of Man has come|[to seek and to save the lost.]',
    ref: 'Luke 19:10', edition: 'LSB',
    pause: 'Find the lamb again. Jesus spoke these words at Zacchaeus’s house. Read Luke 19 together.'
  },
  {
    word: 'People', firstWord: 'Us',
    art: '23-people',
    alt: 'A girl offers a yellow flower to a smaller child. Friends and sheep gather on the hillside.',
    quote: '[He made us, and we are his]—|his people, the sheep of his pasture.',
    ref: 'Psalm 100:3', edition: 'CSB',
    pause: 'Who is offering a flower? Think of someone you could welcome into your play today.'
  },
  {
    word: 'Star', firstWord: 'Joy', night: true,
    art: '24-star',
    alt: 'Travelers with a camel turn toward a bright star above the warm lights of Bethlehem.',
    quote: 'When they saw the star,|[they were overwhelmed with joy.]',
    ref: 'Matthew 2:10', edition: 'CSB',
    pause: 'Follow the traveler’s hand up to the star. Who did they come to worship?'
  },
  {
    word: 'True', firstWord: 'Savior', night: true,
    art: '25-true',
    alt: 'Light spills across the hills. Shepherds and their sheep look up from the grass.',
    quote: 'Today … [a Savior was born for you] …',
    ref: 'Luke 2:11', edition: 'CSB',
    second: {
      quote: 'The true light that gives light to everyone|was coming into the world.',
      ref: 'John 1:9', edition: 'CSB'
    },
    pause: 'Point to the shepherds as you read the angel’s news. Whisper the words “for you.”'
  },
  {
    word: 'Word', night: true,
    art: '26-word',
    alt: 'Mary cradles the baby Jesus in her arms. Joseph leans close in the lamplight.',
    quote: '[The Word became flesh]|and dwelt among us.',
    ref: 'John 1:14', edition: 'CSB',
    pause: 'Look at the baby’s face. This is Jesus, the Word we heard about on page 17.'
  },
  {
    word: 'Morning', firstWord: 'Light', night: true,
    art: '27-morning',
    alt: 'One bright star shines over a fishing boat. A ribbon of gold crosses the water at dawn.',
    quote: '[I am the Light of the world] …',
    ref: 'John 8:12', edition: 'LSB',
    second: {
      quote: 'I am … the bright morning star.',
      ref: 'Revelation 22:16', edition: 'LSB'
    },
    pause: 'Listen for the words Jesus says twice. Where does the light reach on the lake?'
  },
  {
    word: 'Children', firstWord: 'Come',
    art: '28-children',
    alt: 'Jesus smiles and holds out his hand. A little child in yellow reaches toward him.',
    quote: '… Jesus said,|“[Let the little children come to Me] …”',
    ref: 'Matthew 19:14', edition: 'BSB',
    pause: 'Whom did Jesus welcome? Say your child’s name. Thank Jesus for making room for little ones.'
  }
];
