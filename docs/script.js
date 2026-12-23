 
let taskFilter = 'all';
let movieFilter = 'all';
let authInProgress = false;

    const SUPABASE_URL = "https://vexrmjmpencefrqjskqq.supabase.co";
    const SUPABASE_KEY = "sb_publishable_DeXs1AZIIJF-NjkF4xB8Vg_2nslRCuG";

    const supabaseClient = supabase.createClient(
      SUPABASE_URL,
      SUPABASE_KEY
    );

let tasksLoaded = false;

const tabs = document.querySelector('.nav-tabs');
const wrapper = document.querySelector('.nav-tabs-wrapper');

tabs.addEventListener('scroll', () => {
  if (tabs.scrollLeft > 5) {
    wrapper.classList.add('scrolled');
  } else {
    wrapper.classList.remove('scrolled');
  }
});



// ====================================================
// DATA —
// ====================================================

// ====================================================
// DATA —  movies here!
// ====================================================


let movies = [];

async function loadMovies() {
  const { data, error } = await supabaseClient
    .from('movies')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return console.error(error);

  movies = data;
  renderMovies();
}


let moviesLoaded = false;

async function ensureMoviesLoaded() {
  if (moviesLoaded) return;
  await loadMovies();
  moviesLoaded = true;
}

function renderMovies() {
  const tabMovies = document.getElementById('tab-movies');
  const container = document.getElementById('timeline-movies');
  container.innerHTML = '';

  let filteredMovies = movies;

  if (movieFilter === 'pending') {
    filteredMovies = movies.filter(m => !m.watched);
  }
  if (movieFilter === 'done') {
    filteredMovies = movies.filter(m => m.watched);
  }

  filteredMovies.forEach(movie => {
    const row = document.createElement('div');
    row.className = 'post-row visible movie-row';

    row.innerHTML = `
      <div class="post-card">
        <div class="card-body">

          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">

            <div style="display:flex;gap:10px;align-items:center;">
              <input type="checkbox" ${movie.watched ? "checked" : ""}
                onchange="toggleMovie(${movie.id}, this.checked)" />

              <div class="card-title"
                style="${movie.watched ? 'text-decoration:line-through;opacity:0.5' : ''}">
                🎬 ${movie.title}
              </div>
            </div>

            <div style="display:flex;gap:8px;">
              <button onclick="editMovie(${movie.id})">✏️</button>
              <button onclick="deleteMovie(${movie.id})">🗑️</button>
            </div>

          </div>

        </div>
      </div>
    `;

    container.appendChild(row);
  });
}

async function addMovie() {
  const input = document.getElementById('newMovieInput');
  const value = input.value.trim();

  if (!value) return;

  const { data, error } = await supabaseClient
    .from('movies')
    .insert([{ title: value }])
    .select();

  if (error) return console.error(error);

  movies.unshift(data[0]);
  input.value = '';
  renderMovies();
}

async function toggleMovie(id, watched) {
  const { error } = await supabaseClient
    .from('movies')
    .update({ watched })
    .eq('id', id);

  if (error) return console.error(error);

  const m = movies.find(x => x.id === id);
  if (m) m.watched = watched;

  renderMovies();
}


async function deleteMovie(id) {
  await supabaseClient.from('movies').delete().eq('id', id);
  movies = movies.filter(m => m.id !== id);
  renderMovies();
}

async function editMovie(id) {
  const movie = movies.find(m => m.id === id);
  const newTitle = prompt("Edit movie:", movie.title);
  if (!newTitle) return;

  await supabaseClient
    .from('movies')
    .update({ title: newTitle })
    .eq('id', id);

  movie.title = newTitle;
  renderMovies();
}


// ====================================================
// DATA —  tasks here!
// ====================================================



let tasks = [];

async function loadTasks() {
  const { data, error } = await supabaseClient
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error(error);
    return;
  }

  tasks = data;
  renderTasks();
}

function renderTasks() {
  const container = document.getElementById('timeline-tasks');
  container.innerHTML = '';

let pending = tasks.filter(t => !t.completed);
let done = tasks.filter(t => t.completed);

if (taskFilter === 'pending') {
  done = [];
}
if (taskFilter === 'done') {
  pending = [];
}

  // helper: reuse your exact existing row HTML
  const makeRow = (task) => {
    const row = document.createElement('div');
    row.className = 'post-row visible task-row';

    row.innerHTML = `
      <div class="post-card">
        <div class="card-body">

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">

            <div style="display:flex;align-items:center;gap:10px;">
              <input type="checkbox" ${task.completed ? "checked" : ""}
                onchange="toggleTask(${task.id}, this.checked)" />

              <div class="card-title" style="${task.completed ? 'text-decoration:line-through;opacity:0.5' : ''}">
                ${task.task}
              </div>
            </div>

            <div style="display:flex;gap:8px;">
              <button onclick="editTask(${task.id})">✏️</button>
              <button onclick="deleteTask(${task.id})">🗑️</button>
            </div>

          </div>

        </div>
      </div>
    `;

    return row;
  };

  // SECTION 1: Pending
  const pendingTitle = document.createElement('div');
  pendingTitle.style = "max-width:1000px;margin:0 auto 10px;font-weight:700;color:#94a3b8;";
  pendingTitle.textContent = "⏳ Pending";

  container.appendChild(pendingTitle);
  pending.forEach(t => container.appendChild(makeRow(t)));

  // spacing
  const spacer = document.createElement('div');
  spacer.style.height = "30px";
  container.appendChild(spacer);

  // SECTION 2: Done
  const doneTitle = document.createElement('div');
  doneTitle.style = "max-width:1000px;margin:0 auto 10px;font-weight:700;color:#94a3b8;";
  doneTitle.textContent = "✅ Completed";

  container.appendChild(doneTitle);
  done.forEach(t => container.appendChild(makeRow(t)));
}

async function addTask() {
  const input = document.getElementById('newTaskInput');
  const value = input.value.trim();

  if (!value) return;

  const { data, error } = await supabaseClient
    .from('tasks')
    .insert([{ task: value }])
    .select();

  if (error) {
    console.error(error);
    return;
  }

  tasks.unshift(data[0]);
  input.value = '';
  renderTasks();
}

async function toggleTask(id, completed) {
  const { error } = await supabaseClient
    .from('tasks')
    .update({ completed })
    .eq('id', id);

  if (error) {
    console.error(error);
    return;
  }

  const t = tasks.find(x => x.id === id);
  if (t) t.completed = completed;

  renderTasks();
}



async function deleteTask(id) {
  const { error } = await supabaseClient
    .from('tasks')
    .delete()
    .eq('id', id);

  if (error) {
    console.error(error);
    return;
  }

  tasks = tasks.filter(t => t.id !== id);
  renderTasks();
}


async function editTask(id) {
  const task = tasks.find(t => t.id === id);
  const newText = prompt("Edit task:", task.task);

  if (!newText) return;

  const { error } = await supabaseClient
    .from('tasks')
    .update({ task: newText })
    .eq('id', id);

  if (error) {
    console.error(error);
    return;
  }

  task.task = newText;
  renderTasks();
}



async function ensureTasksLoaded() {
  if (tasksLoaded) return;
  await loadTasks();
  tasksLoaded = true;
}

// ====================================================
// DATA —  posts here!
// ====================================================



const POSTS = {
  main: [
    {
      title: "",
      date: "2025-09-15",
      photos: [
        "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/548124882_1301688905082331_1071513579234263600_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=eWhPagOBMfcQ7kNvwGByZAR&_nc_oc=AdoQv3SVLzpEOYD61i9ScPtByqZWhPdBEB9W4JNFk0SohxbNbYX2k4BQOWnL_lZ3LFP1kDlB9cEqkqc4M23r91EV&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=uBJjUDsWThHHfGLaoWJE7Q&_nc_ss=7b2a8&oh=00_Af7ZNHcW4tJb2s36Okmv-V0oZZa84A2jkmY97yrBVwH-Kg&oe=6A155798",
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/548514776_1301688948415660_8927827410116630479_n.jpg?_nc_cat=110&ccb=1-7&_nc_sid=833d8c&_nc_ohc=cq17f4FWKFMQ7kNvwEpt-pl&_nc_oc=AdpVrBkWxjaWa_15dqrXwWOqp0AD49apfCQuEGSsWcYWnWW0MIrQmTNbohI_pB3fShxoHmclAhlAzJGIq6ilMUTP&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=GhwOKYX96Yw3S5l8NZzKvQ&_nc_ss=7b2a8&oh=00_Af7h3kNuS89lcKzTB6e0-0ZgIQad_p9EtVxidD1sWGoB-g&oe=6A15513A",
        "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/547005160_1301688975082324_5574386510447917089_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=100&ccb=1-7&_nc_sid=833d8c&_nc_ohc=oP460wG4Qy0Q7kNvwGcNb2_&_nc_oc=AdpC08Bqoe10lhjlGCfLcF65CBjLu9-DkwsEVPUoMmzyVjou2DLhJI4IjKjsiy5SD_0I88a9hnkMM9rM0YyfwnJJ&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=wKGZISuRRf-swmJuibU0MA&_nc_ss=7b2a8&oh=00_Af7zn0qPodr6Ilwx-4NMu0ZwmuFbrdBuap-0Ru6YrcptSQ&oe=6A1537E4"
      ],
      content: `Forgotten Roots and the Misconceptions Spread
1) Forgotten Roots, Who are the Palestinians?
Many Palestinians today identify as Arabs because we speak Arabic and have lived under Arab Islamic culture for over 1,400 years. But history and genetics tell a deeper story: we are descendants of the original Canaanites, the people who lived here thousands of years before the Arab migrations.
• The Canaanite languages (including early Hebrew and Phoenician) were spoken here long before Arabic.
• The original religion was polytheistic, worshipping deities like El, Baal, and Asherah.
• My own DNA results confirm direct continuity with ancient Canaanite populations evidence that modern Palestinians are not outsiders but the living descendants of the very first people of this land.
Adopting Arabic and Islam later in history did not erase these roots. We did not come from the Arabian Peninsula we were always here.
2) The History of Canaan
Canaan was never a single empire it was a mosaic of city-states and later a prize for great powers: Egyptian, Assyrian, Babylonian, Persian, Greek, and Roman.
But through it all, the Canaanites remained the foundation of the population.
• Phoenicians flourished along the coast.
• Highland Canaanites evolved into the Israelite kingdoms.
• The Philistines whose very name comes from the Hebrew Pelištīm, meaning “invaders” or “migrants” arrived from the Aegean around the 12th century BCE and settled along the southern coast. Over time, they blended with locals but were never the indigenous people of Canaan.
Empires came and went, but the people of the land adapted and endured.
3) The Rise of Judaism & the Israelites
The Israelites emerged from within Canaanite society itself. They were not foreign invaders but Canaanites who developed a new religious identity.
• The high god El of Canaan became Elohim in Hebrew.
• Early Israelites also worshipped alongside Asherah and Baal before gradually shifting to Yahweh.
• Over time, especially after the Babylonian exile, Israelite faith moved from polytheism to strict monotheism, giving birth to Judaism.
This was not a replacement of Canaanites it was a transformation among them.
4) How the Land Became “Palestine”
After the Bar Kokhba revolt (132–136 CE), the Romans renamed the province Syria Palaestina.
• This was partly to punish the Jews by erasing Judaea’s name and mocking them with the name of their ancient rivals the Philistines, remembered as outsiders in biblical tradition.
• Later, under Byzantine and Islamic rule, the name persisted.
So the word “Palestine” has foreign origins, but the people remained the same Canaanite descendants beneath every name and empire.
5) Continuity Through Languages & Religions
One of the greatest misconceptions today is that adopting a new language or faith makes you a “different” people. That is not true.
• Canaanites first spoke Canaanite dialects, then Aramaic, and later Arabic.
• They first worshipped a pantheon of gods, then some became Jews, others Christians, and later many became Muslims.
But none of these shifts erased their history or bloodlines. Just as speaking Hebrew today does not automatically make someone an ancient Israelite, speaking Arabic does not mean Palestinians came from Arabia. Language and religion can change, ancestry does not.
6) Conclusion:  Lost Memory, Living People
Modern debates about this land often ignore both history and genetics. Some say Palestinians are just “Arabs,” others claim Jews alone have the ancestral link. Both are incomplete.
The truth is layered:
• Palestinians are the living descendants of the Canaanites.
• Judaism was born within the Canaanite world.
• The name “Palestine” came from Romans and Greeks, not from Canaan itself.
• Over millennia, the people adapted to new rulers, new languages, and new faiths yet their roots remained.
Empires fall, names change, religions shift but the people of this land carried their ancestry through every era. To forget that is to lose sight of the truth.
We are the Canaanites. We always were.`
    },

    {
      title: "",
      date: "2026-05-27",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/skin1.jpeg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/skin2.jpeg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/skin3.jpeg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/skin4.jpeg",
         ],
      content: `● Have you ever wondered why humans evolved different skin tones?
The answer begins with: Melanin.
Most people think melanin only affects appearance. In reality, it is one of the most important evolutionary adaptations humans ever developed.
Melanin is the pigment responsible for skin, hair, and eye color. But biologically, its main role is protection.
● The Sun emits ultraviolet (UV) radiation. Too much UV exposure damages DNA, accelerates aging, increases skin cancer risk, and can even destroy folate (Vitamin B9), which is essential for fertility and fetal development.
● Early humans evolved in regions with intense sunlight, especially near the equator. Because of this, evolution favored darker skin with higher melanin levels.
Why? Because melanin acts like a natural UV shield.
It absorbs and scatters part of the ultraviolet radiation before it penetrates deeper into the skin.
In simple terms: More melanin = more natural protection against intense sunlight.
● As humans moved into colder regions with weaker sunlight, a new biological problem appeared:
Vitamin D deficiency.
The human body produces Vitamin D3 using sunlight.
When UVB rays hit the skin, they trigger a chemical reaction:
▪︎ 7-dehydrocholesterol + UVB radiation → previtamin D3 → vitamin D3 (cholecalciferol)
The problem is: Melanin also reduces the amount of UVB that reaches the deeper skin layers where this process happens.
So while darker skin protects better against UV damage, it also slows Vitamin D3 production in low-sunlight environments.
Because of this, evolution gradually favored lighter skin in northern regions since it allowed more efficient Vitamin D synthesis under weak sunlight.
● Why is Vitamin D3 so important? Vitamin D3 is not “just a vitamin.” It functions more like a hormone and affects multiple systems in the body.
It plays major roles in:
• Calcium absorption and bone strength.
• Immune system regulation
• Muscle function
• Hormone balance
• Brain and mood regulation
Low Vitamin D levels are associated with:
• Fatigue
• Weak bones
• Immune dysfunction
• Depression and seasonal mood changes
● This is one reason why populations with darker skin living in very low UV environments may have higher risks of Vitamin D deficiency if diet and lifestyle do not compensate properly.
Meanwhile, populations with lighter skin exposed to intense sunlight have less natural UV protection, increasing the risk of skin damage and skin cancer.
So neither skin tone is “better.”
Each evolved as a biological adaptation to different environmental pressures.
Human skin color is basically evolution negotiating with the Sun.
Your skin is not random. It is a map of where your ancestors survived for thousands of years.`
    },


  {
      title: "",
      date: "2026-05-21",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/702734400_1523111532940066_7487092687627016305_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=111&ccb=1-7&_nc_sid=833d8c&_nc_ohc=AldOS4tK598Q7kNvwHHKJ0D&_nc_oc=Adr7tX7mNHGx1M-NHWGvNYMM0r2a5eEdAfit7Ipq75CHnlDplEma7_2uP1BLehSsza6YHWAbKrsVcyXOD26AlZWA&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=iOHXUBiQ4ylL5I8cbD8-pA&_nc_ss=7b2a8&oh=00_Af6TGGBJ10ORmaN_qfO8a6yD2biIgZaB3HHo0uVml7z0UA&oe=6A154ACD",
		"https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/703890868_1523111572940062_8065805004993632444_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=102&ccb=1-7&_nc_sid=833d8c&_nc_ohc=iI9YGqeRKWMQ7kNvwErOO-k&_nc_oc=AdoxB_pGZsp_xvN_gLXnMmqwnyLTp4clp83ZXbH8GIalDtGxV4nt7mUJfDgptCwX0s0L-sJmEPW6TPPpjzs0NCCb&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=QuSseE9KvjHGPc9TCtclyw&_nc_ss=7b2a8&oh=00_Af4ut_gz3Zc0VzwcHA1FMSKxzpy8MzOuLlPOON8JOVdnrQ&oe=6A1559A4",
		"https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/702502103_1523111616273391_4386684403104055755_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=101&ccb=1-7&_nc_sid=833d8c&_nc_ohc=Q8MkKLhW550Q7kNvwH3x1RN&_nc_oc=AdqyA647S1lXkN5432q4Z9S1x4OnOz7VNEiIifd060uWQ4cHZPzxVeyrAxEpXzzVJ8bZvX4VHW0eVOvD54PRuDOZ&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=tGwbuR5ZJZ_eOqYdCJDwtw&_nc_ss=7b2a8&oh=00_Af6fT95ghD4vSjOQnV6yG8HnfYVVnlVT2ZYdifppxtCeMA&oe=6A155EFE"
      ],
      content: `Humanity learned how bacteria defend themselves and turned it into a gene-editing weapon. The power to rewrite life no longer belongs to evolution alone.
● CRISPR-Cas9: The Biological Cheat Code
Most people think bacteria are primitive little blobs floating around doing nothing.
Wrong.
Bacteria have been fighting biological warfare for billions of years. And in that war, they accidentally invented one of the most powerful technologies humanity has ever touched:
CRISPR-Cas9
A system so precise it can literally edit DNA almost like using “find and replace” in a Word document.
Yeah. Nature casually invented molecular programming before humans even discovered electricity.
● First: Why Did Bacteria Create CRISPR?
Bacteria constantly get attacked by viruses called: Bacteriophage
These viruses inject genetic material into bacteria and hijack them to make more viruses until the cell explodes.
So bacteria evolved a defense mechanism.
Instead of just dying helplessly, they started keeping genetic “mugshots” of viruses that attacked them before.
That memory system became:
CRISPR
Clustered Regularly Interspaced Short Palindromic Repeats
Which honestly sounds less like biology and more like Elon Musk naming his child.
● How Does CRISPR Actually Work?
Imagine this:
A virus attacks a bacterium.
The bacterium survives.
It cuts a small piece of the viral DNA and stores it inside its own genome like a biological FBI database.
Next time the virus attacks:
1) The bacterium recognizes the viral DNA
2) It produces a guide RNA matching the virus
3) The enzyme Cas9 follows that guide
4) Cas9 cuts the viral DNA apart
Done. Threat neutralized.
It’s literally molecular scissors guided by genetic GPS.
● The Cas9 Enzyme
Cas9 = the executioner
Scientists realized something terrifyingly genius:
“What if we could program Cas9 to cut ANY DNA sequence we want?”
And suddenly biology changed forever.
Instead of targeting viruses:
We can target:
• defective genes
• mutations
• cancer related sequences
• viral DNA
• inherited diseases
• Potentially even traits.
That’s where things get ethically spicy.
● What Can CRISPR Potentially Do?
1) Genetic Diseases:
Scientists are already using CRISPR experimentally against:
•sickle cell anemia
•certain inherited blindness conditions
•muscular disorders
2) Cancer Research
Modified immune cells can potentially be engineered to attack tumors more effectively.
3) Agriculture
CRISPR can create crops that:
•resist drought
•survive disease
•need fewer pesticides
Viral Research
Some scientists are exploring whether CRISPR systems could target viral genomes directly.
● But Here’s The Dark Part
CRISPR is powerful. Too powerful.
Because once you can edit genes, you can start asking dangerous questions.
Where is the line?
Treat disease?
Enhance intelligence?
Designer babies?
Physical traits?
Selective genetics?
• Now we enter philosophical territory.
Because humanity historically sucks at handling power responsibly.
• The Biggest Fear: Germline Editing
If edits are made in embryos:
The changes can pass to future generations.
Meaning: You are not just editing one human.
You are editing an entire bloodline.
That’s insane when you really think about it.
One lab mistake could echo through generations like a biological typo nobody can fully erase.
● CRISPR-Cas9 might become:
one of humanity’s greatest medical breakthroughs or one of the biggest ethical disasters in scientific history
Probably both.
Because every powerful technology in history has been both salvation and catastrophe depending on who holds it.
Fire. Nuclear energy. Artificial intelligence. Genetic editing joins the list too.
And the craziest part?
It all started with bacteria being tired of getting jumped by viruses.`
    },
	{
      title: "",
      date: "2026-05-13",
      photos: [
        "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/696480550_1516476020270284_1514210307011076346_n.jpg?_nc_cat=101&ccb=1-7&_nc_sid=833d8c&_nc_ohc=eSHf_YWMB9AQ7kNvwF2HKXJ&_nc_oc=Adra_WChOAHgagPeyku3FJ7I7cKKJnM5uBG1e5eazrmKmyoevQ71DrPLsVsAFYCXuSxQfynT-5PsupScpKZdw9ey&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=sAeb4nm2aGVRX4xc4DeSmA&_nc_ss=7b2a8&oh=00_Af6Oo4m43Fi-YAUxSc_2RqPGVHvbQPd3mPg_IexzcTRV0w&oe=6A153B2F",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/697777789_1516476056936947_1690139933564153127_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=7bIUf4DSw-4Q7kNvwHbUMQj&_nc_oc=AdraSkPYAkSFiwpkIgPvF5luZZx0GOQFTHRyEQWlGxm2F-uEAkX1D1GuQnApqGSheZDys6Aw80ia2yxRg5LhqY3-&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=6sx-1cdkGKAZ-i_qnJr0UQ&_nc_ss=7b2a8&oh=00_Af494yDrrsQZFaOlckcQvF3S-0jvmQ6i5GP-m_TjGd18ag&oe=6A155FB9",
		"https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/697394666_1516476116936941_2987334706626890017_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=106&ccb=1-7&_nc_sid=833d8c&_nc_ohc=co8bCBCiLL8Q7kNvwGGK6OL&_nc_oc=Adr7J6HB7DRgxKcOdtgnDJLClsKlEMDw27WEerMOe4Qtozk9OqNk-4xLd2JwhQYlX7Az4-HrJ0x9_VcCnmYOV9nJ&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=suxETTU2Fa7C1SxHn6EyeA&_nc_ss=7b2a8&oh=00_Af5NOJni32IX56CYilox1KlPCWba1lfgrmvLAX3p2pQ3Ag&oe=6A15438D",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/699469045_1516476163603603_7856960620586610269_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=0P4rw9boNO4Q7kNvwEzxnNn&_nc_oc=AdrfYagd4GhTG7p1K_aGj9oVdQy8W0utmvr1_bLJukCQbcAjZ3mva2fJ2ij01oKgybHWpAWAcwIqaY1m5dYU70MD&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=ni6wmVgPbYlCczDV9gh5sw&_nc_ss=7b2a8&oh=00_Af5Eha5q1FfPdOr5ZinOYTqs4lnLQISDrCukfUN52sSUzg&oe=6A155B55"
      ],
      content: `“The most successful biological entity on Earth might not even be alive.”
● What Even Is a Virus?
Viruses are microscopic infectious particles made of genetic material wrapped inside a protein shell.
That’s it.
Just biological code with one objective: Replicate.
● Are Viruses Even Alive?
This is where scientists start fighting
Why some scientists say viruses are NOT alive:
• They cannot reproduce independently
• They have no metabolism
•They don’t respond to stimuli like cells do
• Outside a host they are inert
Why others argue they ARE alive:
• They evolve through natural selection
• They mutate
• They adapt extremely fast
• They carry genetic information
• Viruses exist in this weird gray zone between chemistry and life.
• They are like biological pirates: They don’t own ships, they steal yours.
● How Do Viruses Actually Work?
Basic Viral Infection Cycle:
1. Attachment
The virus recognizes specific receptors on a host cell.
Like a lock and key.
If the receptor doesn’t match: No infection.
That’s why many animal viruses cannot infect humans.
2. Entry
The virus enters the cell or injects its genetic material.
3. Hijacking
The host cell’s ribosomes start reading viral instructions.
The cell thinks:
“Ah yes, normal work.”
Meanwhile the virus is basically installing ransomware.
4. Replication
The cell produces:
Viral proteins
Viral genomes
New virus particles
Thousands of them.
5. Release
New viruses burst out or escape the cell.
Then the cycle repeats.
Your body becomes a biological copy machine.
● Why Don’t We Have “Actual Footage” of Viruses?
Because viruses are absurdly small.
A typical virus is around:
20–300 nanometers
For comparison:
Human hair width ≈ 80,000–100,000 nanometers
Viruses are literally below the resolution limit of normal light microscopes.
Visible light wavelengths are too large to properly resolve them.
That’s why scientists use:
Electron microscopes
Cryo-electron microscopy
Computer-generated reconstructions
• So when you see those detailed colorful virus images online?
Most are:
Scientific renders
Reconstructions
Colorized electron microscope images
Not regular “camera footage.”
The famous coronavirus images?
Mostly digitally colored electron microscope scans.
Basically: You cannot film viruses the way you film a lion or a shark.
You’re trying to record something smaller than the wavelength of visible light itself.
● Viruses vs Bacteriophages
A bacteriophage is simply:
A virus that infects bacteria.
“Phage” comes from Greek meaning “to eat.”
These things look straight-up alien.
Like tiny lunar landers engineered by H.R. Giger.
Main Difference:
▪︎ Virus
Infects animal/plant/fungal cells
Often enters entire cell
Shapes vary widely
Can cause human disease
▪︎ Bacteriophage
Infects bacteria
Often injects DNA like a syringe
Classic spider like shape common
Usually harmless to humans
Some bacteriophages are actually being studied as alternatives to antibiotics because they can target dangerous bacteria directly.
Which is honestly insane: Using viruses to kill bacteria to save humans.
● Viruses force us to question what life even is.
They are not fully alive.
Not fully dead.
Just instructions searching for machinery.
Tiny packets of code capable of:
Crashing civilizations
Driving evolution
Reshaping ecosystems
Altering history
Human empires collapsed because of entities     smaller than dust.
Because microscopic strands of genetic code learned how to copy themselves efficiently.
That’s both horrifying and kind of beautiful in a cosmic dark humor way. `
    },
 	{
      title: "",
      date: "2026-04-11",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/670656395_1490025266248693_4995218580059019457_n.jpg?_nc_cat=110&ccb=1-7&_nc_sid=833d8c&_nc_ohc=q3Zf_caoDMwQ7kNvwFhO93O&_nc_oc=AdqnEvpJED7zlVEAEOLBCokKUy9ZUJEWusSMTk3xvgEZz3e7Qxxo-SIJ7MaMuCkvqYMYf20d1iIAMeReenjZpqKO&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=X4RsAb8g_EeSESLJEeSmvg&_nc_ss=7b2a8&oh=00_Af4SBSwCjL6D8peU7yNZ4clPuwGxSmciCSUhhXlsWpEp3Q&oe=6A1549FC",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/671742806_1490025302915356_4058807635074793416_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=833d8c&_nc_ohc=ZgVWsj-chPkQ7kNvwHwsJn7&_nc_oc=AdpauTUHcCgqtG5Jz9zMd7Mk5XruzA-7cMvOipp4NaCcUo84gIzTubkClnThDthShFtn9tZVKkO8BeaO7hkHxyT8&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=X3IFQd9vg-Ve_jqH3Qb5bA&_nc_ss=7b2a8&oh=00_Af6hFFncFjn2NwjQ5iHyVtOU5lQT2wTQB_3HQODlbnNwRw&oe=6A1550A8",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/669680728_1490025346248685_628221016719826846_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=_NqXBXpIv7sQ7kNvwETLltU&_nc_oc=AdpY3i6GfHrEROLDJHa4XK3JVJrOOWLkKYZeYBMXgquA8BCyPXYX3q7SMF82ZdfacVHCe-CXpQXM2mSDrckpOIne&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=wgjJfub-sHrWmS6zcNkUag&_nc_ss=7b2a8&oh=00_Af4Eta1PRrgwHIotfyDu-IB5AkWrtU7-HZ8ACxIrI-_cbQ&oe=6A154DEC",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/670482885_1490025396248680_8143723292938525762_n.jpg?_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=5Sp80MPnqO0Q7kNvwEtSuCW&_nc_oc=Adr--S_Ce9KX3htFBHJxVZTBTvZFINgqaSSKu3IXDnUowBp4MbFDmK46Q5UyDQNHNRDLNizUilLzEFcFD4fw6Q0H&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=8HQNjl1J0eb90Q0kR_u93Q&_nc_ss=7b2a8&oh=00_Af6a_p3SS-liojsh-pnZsuMvkNAW2qSx4ZvLUQSGTfDe5w&oe=6A154695",
		"https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/670890620_1490025426248677_6938520008894139122_n.jpg?_nc_cat=106&ccb=1-7&_nc_sid=833d8c&_nc_ohc=cJZhPLWcjoMQ7kNvwG3WI-I&_nc_oc=Adp7hR2CJDBD8gD4CtKbk0FUpbTms6A-w-Fq4oEWjkBlSrWsg-xmX6ZQFdt-UwIh4JR7j5PFOu3vg7YpfRSEaXDK&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=0Z1ByqCZVPWGB7H2RADK2A&_nc_ss=7b2a8&oh=00_Af65ci-n7I1lzmTzHJFryWC9PJ35hKu5roKChBJNwOu7KQ&oe=6A1532B6",
		"https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/671593606_1490025459582007_5261208897729962169_n.jpg?_nc_cat=104&ccb=1-7&_nc_sid=833d8c&_nc_ohc=LOLg2MknFYcQ7kNvwF965Er&_nc_oc=AdpUvBYkjkvp1wOdcfN0Bh63YhLgE_fYdlGU0qxLkgEAeBWCxW7AmiOVf44HTMVV2lx4FIZXDSZfzWiRLNMgyD8r&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=ZQOPW6DhEvCC9yFSBIgl3g&_nc_ss=7b2a8&oh=00_Af6oELVdRH15_2N5C5Ss-7kTNzWWJ_KHh5Ua9vd0xgryNA&oe=6A154042"
      ],
      content: `● Just as governments can face internal revolutions when certain groups reject the laws that keep society stable, the human body can experience its own biological uprising.
● Cancer begins when a normal cell stops obeying the regulatory systems that maintain order inside the body.
Every healthy cell is programmed to follow strict biological rules: when to grow, when to divide, when to repair itself, and when to die.
A cancer cell is, in essence, a rebel cell, one that breaks away from collective control.
Instead of cooperating with the organism, it begins acting only for its own survival: ignoring signals to stop dividing, resisting death, consuming resources excessively, and eventually invading neighboring tissues.
What starts as one rebellious cell can become a growing population of rogue cells, forming tumors and, in advanced stages, spreading to distant organs through metastasis.
In biological terms, cancer is not chaos from outside, it is betrayal from within.
● How Cancer Begins
Cancer is caused by accumulated mutations in DNA that damage the genes responsible for regulating cell behavior.
These mutations may result from:
• Smoking and carcinogens
• Radiation exposure (UV, X-rays)
• Certain viruses such as HPV or hepatitis B/C
• Chronic inflammation
• Inherited genetic mutations
• Random replication errors during cell division
When critical genes fail, especially oncogenes and tumor suppressor genes like p53, cells escape regulation.
● The Oxygen Paradox: Why Cancer Thrives in Low Oxygen Environments?
Most healthy cells rely on oxygen-dependent mitochondrial respiration for efficient energy production.
 C₆H₁₂O₆ + 6O₂ -> 36ATP + 6CO₂+ 6H₂O
Cancer cells often abandon this efficient system and switch to a faster but wasteful pathway called:
The Warburg Effect
Even when oxygen is present, many cancer cells prefer glycolysis:
 C₆H₁₂O₆ -> 2 ATP + 2 lactate
This produces less ATP, but much faster.
That speed supports rapid growth and division.
Why This Helps Cancer
This metabolic switch allows cancer cells to:
• Generate energy quickly
• Produce building blocks for new cells faster
• Survive in hypoxic tumor cores
• Acidify surroundings with lactate, aiding invasion
Tumors often outgrow their blood supply, creating low-oxygen zones where normal cells fail, but cancer cells adapt.
● Critical Scientific Note
Low oxygen does not directly cause cancer.
Cancer is fundamentally driven by DNA mutations.
Hypoxia simply creates an environment where aggressive cancer cells gain an advantage.
● some people think that cutting sugar completely kills cancer but does it work?
Short answer: No, cutting sugar does not “starve” cancer.
That idea gets thrown around a lot online, but biologically it’s oversimplified and kind of bogus when stated that way.
Why?
○ Cancer cells do consume a lot of glucose, yes. Because they divide rapidly, they burn fuel like a startup burning investor cash.
But here’s the catch:
• All your normal cells also need glucose, especially the brain, red blood cells, and muscles.
• Even if you stop eating sugar completely, your body is not stupid, it will manufacture glucose from proteins and fats through gluconeogenesis.
• So blood glucose never just drops to zero unless something is catastrophically wrong.
○ What Actually Happens If You Cut Sugar?
Reducing excess refined sugar can still help indirectly:
• Lowers obesity risk
• Reduces chronic inflammation
• Improves insulin regulation
• May lower risk factors for some cancers
Obesity and high insulin levels are linked with increased risk for cancers like:
breast, colon, pancreatic, and endometrial cancer.
So:
Cutting excessive sugar may reduce cancer risk,
but it does not selectively kill existing cancer cells.
○ Why Cancer Still Survives?
Cancer cells are metabolically flexible little bastards.
If glucose is scarce, many can switch to:
• Amino acids (like glutamine)
• Fatty acids
• Ketone-related metabolic pathways in some cases
They adapt. That’s why cancer treatment is far more complex than “just don’t eat sugar.”
●  Real Clinical Reality
Actual cancer treatment targets include:
• Surgery
• Chemotherapy
• Radiation
• Immunotherapy
• Targeted metabolic drugs
Researchers are studying metabolic therapies, but no credible oncology system says sugar elimination alone cures cancer.`
    },

	{
      title: "",
      date: "2026-04-09",
      photos: [
        "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/668452613_1488630926388127_3195279418291340541_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=yBYLfG9bos4Q7kNvwEJL8K4&_nc_oc=AdoZESejqf8-E_WVtvF2ylUd_DzvpviCdkvnHVBN44z1AFrX3rLfEP03QOePlueypsbH4gfL7ReKdQOM6XPuoGUU&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=7oIRfZ9aT3SyZQrgurMbQg&_nc_ss=7b2a8&oh=00_Af65lDSM0aqDoHB3UbGqgpGrhB9ZhulVx2wYTqWG4j0dPw&oe=6A15634E",
      "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/669728946_1488630963054790_34997885123151811_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=108&ccb=1-7&_nc_sid=833d8c&_nc_ohc=20m3L6F9meMQ7kNvwHMIRJV&_nc_oc=AdoAkssbr-u_VAtPXoUHA9jr0Bwfvq4jk68Us89zAES1B0vsZXg17ZZXiTeJPp-W1_HoDYOzqzuZXRc5ZMWGfyT3&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=wfwE4qU5k7E6dGVUIUcL1w&_nc_ss=7b2a8&oh=00_Af7hnl99qiMGdRN5k7d85SOC2LD4-46LWqpqoXQVAeG08w&oe=6A155C04",
      "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/668924146_1488630989721454_177417812559069825_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=106&ccb=1-7&_nc_sid=833d8c&_nc_ohc=SlmNP6d5x9kQ7kNvwGJUGaq&_nc_oc=Adp3yzVCbrgXnlI1-RF-intH1y1gPB7n-HA9QeVDADLoONtld96qIywy09TqbkupexQe3ATiYjKsI3DxkeS4LrSs&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=2cF24K2Q-Bt6VI0m5PM1ig&_nc_ss=7b2a8&oh=00_Af49s2WxevHz5vpC5kuDDUecTaw-IUvIvUPSXk0sIKlVVA&oe=6A154A8B",
      "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/669678734_1488631033054783_1531655127534970101_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=1CMJk7sQQhIQ7kNvwHeSJhs&_nc_oc=AdqTpy7HDNyLU5c04zCo9m4LUDPA1orjOgJ5V4DH3jCpASvr3FoeXAMXbmJ-IMKG2C6OY3MYns6ff1a5svhee2Zc&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=NtmC4YvVKsp40-W_o_R8Kw&_nc_ss=7b2a8&oh=00_Af4w7euOh6FBlIzSahiceoUtxGBAq46wpviopmFnLitzTg&oe=6A1564BC",
      "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/668898626_1488631076388112_3541126093808072652_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=101&ccb=1-7&_nc_sid=833d8c&_nc_ohc=eli1rNa6kxAQ7kNvwHe08B6&_nc_oc=Adrhe5PUxamZR1IhuRCu1RwBRdMIBK8Xq0K9XLeglKu8N3L-78fsfAcnpa6RaniOi5J57tjI7sHB_7IerwqImd78&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=EHtP1HXthtXiRfkdKL8tqA&_nc_ss=7b2a8&oh=00_Af5hG7cbq09_h8zdmdDAXANo9ARpwrU19Qg13QnGFNuBaQ&oe=6A1534DB",
      "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/668729900_1488631119721441_6618073364117385189_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=104&ccb=1-7&_nc_sid=833d8c&_nc_ohc=4f_qpPaFc38Q7kNvwFkgA39&_nc_oc=AdrPccolif2s0yHqq83B21VmnrXYLNHePb7vSXUOTCIvqJbiQpYxB9kzkqT9Y1F5fqIueb_wlnbBnRO1NgrtZMSc&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=HvzcSKPNGDmi1ycpmCkfYg&_nc_ss=7b2a8&oh=00_Af460dMx8RMT8VyUcovsXST4jLexKAB8PxJizBIbKLVD5A&oe=6A154A21",
      "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/667876305_1488631166388103_7714172820947777341_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=101&ccb=1-7&_nc_sid=833d8c&_nc_ohc=Df4zR3uO9roQ7kNvwHnizSQ&_nc_oc=AdodawAnDlybD7DKK_AYviK2ijl3Ot1GdwfC-DL1HM8hDgD4SAhEflWWR2GW2UYhQxz2tYDPwNbquqdaVZ4z8Y-w&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=x-ttYU_0S0weROmiZ0u27Q&_nc_ss=7b2a8&oh=00_Af4EGq8vhvsrFQjUrTHoNISFYggnZXFuvmYq2hs46XA1cA&oe=6A155BF6",
      "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/669058762_1488631199721433_8508185089567549858_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=101&ccb=1-7&_nc_sid=833d8c&_nc_ohc=THBrYPNNmz4Q7kNvwGLezLX&_nc_oc=AdppsZ_-mZ-AJcMgAELeHPDBn1iriAmDSPlJyaPeX8dpx5mWKUVrkPNJ0Tr2OY6HLuL-Lmz4pU5aaPO6WIWkWP09&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=O_lB1PcM2JYy0bfpzlw83A&_nc_ss=7b2a8&oh=00_Af6L4JHFXebe2lU78s_dD_iUftVS9FUL5BC1vDbkcV7KYA&oe=6A155DFD",
      "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/668924649_1488631273054759_5233444311218835774_n.jpg?_nc_cat=108&ccb=1-7&_nc_sid=833d8c&_nc_ohc=GB8_Avf6W_8Q7kNvwGW4Lbl&_nc_oc=Adq5WdmOdO1KHzxYuAuQn6Y7JSKSe7n_YQHR5janAgcjVDRoIhYpr0bYx33alDwxhdQrcgfqJvzQ1ftHnt1yMNTj&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=tnSeE8wi1aEu7YC3xGmG3A&_nc_ss=7b2a8&oh=00_Af4t80hh0ey6INxkTUWjzHDY1wJJnMCiyZ4C2VRMFALiIg&oe=6A154430"
      ],
      content: `Your body is fighting a war every second and most people have no idea how.
The human immune system operates through layered defense mechanisms, each with a specific role in identifying and eliminating pathogens.
● 1. First Line of Defense (Physical & Chemical Barriers):
These defenses prevent pathogens from entering the body:
• Skin → physical barrier
• Mucus & cilia → trap and remove microbes
• Stomach acid (HCl) → destroys ingested pathogens
• Enzymes (e.g., lysozyme in tears/saliva) → break down bacterial walls
● 2. Innate Immunity (Non-Specific Immediate Response):
Activated when pathogens bypass the first line of defense.
This system responds within minutes to hours:
○ Physical & Early Recognition
• Epithelial barriers → first interaction with invading microbes
• Dendritic cells → detect pathogens and initiate immune signaling
○ White Blood Cells (Leukocytes)
• Neutrophils & macrophages → phagocytosis (engulf and destroy pathogens)
• Natural Killer (NK) cells → destroy infected or abnormal cells
○ Soluble Components
• Complement system → enhances pathogen destruction and opsonization
• Natural antibodies → provide immediate, non-specific recognition
○ Inflammatory Response
• Increased blood flow, heat, and swelling, which recruit immune cells to the site of infection.
This stage is non-specific (same response to many pathogens).
● 3. Adaptive Immunity (Specific & Long-Term Response):
Activated when innate immunity is insufficient.
An antigen is any molecule recognized by the immune system as foreign (often found on pathogens).
○ T Cells
• Helper T cells (CD4⁺) → coordinate immune response
• Cytotoxic T cells (CD8⁺) → kill infected cells
○ B Cells
• Differentiate into plasma cells
• Produce antibodies specific to the antigen
○ Immunological Memory
• Memory B and T cells remain after infection
• Faster and stronger response upon        re-exposure
 This is why vaccines work.
● What protects individuals can reshape entire populations.
When Immunity Becomes a Historical Force:
Following European arrival in the Americas (15th–16th centuries):
Populations were exposed to novel pathogens:
• Smallpox
• Measles
• Influenza
Indigenous populations had:
• No prior exposure
• No immunological memory
• High susceptibility
Mortality rates reached 50–90% in some regions.
This was not intentional biological warfare in most cases, but the epidemiological impact was catastrophic.
● North Sentinel Island
The Sentinelese are one of the last uncontacted populations.
Their condition:
• Long-term geographic isolation
• No exposure to global pathogens
• No prior adaptive immunity to many global infectious diseases
Even mild infections (e.g., influenza, measles) could be fatal.
○ For this reason, the Government of India enforces strict exclusion laws:
• No travel within ~5 km of the island
• No contact allowed
• Violations are illegal
This is a public health protection strategy, not just cultural preservation. `
    },

	{
      title: "",
      date: "2026-03-29",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/659685234_1479366353981251_4469725300374034138_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=110&ccb=1-7&_nc_sid=833d8c&_nc_ohc=YPq0bq0t0KsQ7kNvwE_rq7f&_nc_oc=Ado0BkuvlCIogXV6zKVrCNDt-sQTByslhlZa4pP-jIsyMPJsDT33Yt1LfEJqvEEroA2gC7T3FO9zbLnWnoxVd9jM&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=bzMiY1GShl42W_JNo6HM1A&_nc_ss=7b2a8&oh=00_Af7ku5NABZiR_o0gau5lJjJl48DTxpQ-XC0nj4zMmlB5tA&oe=6A153A97",
        "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/657693263_1479366387314581_7564316737585585596_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=104&ccb=1-7&_nc_sid=833d8c&_nc_ohc=4k4s8dkvxa8Q7kNvwF61__X&_nc_oc=AdqLP_AiYlUJUmyq3tXDa9cSX_nMzwV6VdEL_G7WFb3sRVmjkZKPX4mwDjd9tRoL-N8yGIPmrsQi6OSSbXGpM4U7&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=m9Pb2cDYICbaEPM_FO_EKg&_nc_ss=7b2a8&oh=00_Af7JAu44cfl772xinI2oBB89BG3XtK0zf6dR7g5Q-8_k3A&oe=6A153359",
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/659743862_1479366430647910_1659619112778718193_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=484PLJ0cN2oQ7kNvwGCM4d3&_nc_oc=AdqnBe2RfOVAH69UB5u7P8d6ebMO1rAGxnIHxQqYnpyyA5cLaea4VgJ81UXCteoqDe6qI5xikruJxwken89pNlGl&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=GvG74yZZOQtxlBl40JlW8g&_nc_ss=7b2a8&oh=00_Af7tVXRCvZDAAWtgj0vL7FBjDoVhFI_ja7zjAqbNubvB-Q&oe=6A1542E6",
        "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/657518590_1479366493981237_3104180475265545058_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=-bJComOq8d0Q7kNvwE6I7kX&_nc_oc=AdrCaNA3Ly4GOUR27T9VFyigKOv02dZ0NSZE5qivyeMxByIo3io-0JLiyJIP3r0CoqXAPV6JBLrsceuTBkDHE-Pc&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=Hyci7u7K9rt85J2VjVl_dA&_nc_ss=7b2a8&oh=00_Af4odyZGQqbEszcYDAimlrk2QD16cfNE4ErZxbQHeVlJ3Q&oe=6A1531DA",
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/658149551_1479366527314567_3729529593510541454_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=111&ccb=1-7&_nc_sid=833d8c&_nc_ohc=SgMNZs2bFiMQ7kNvwFK1VGN&_nc_oc=Adpeka3Zj7K7PrFxfkhtrwV31KSNYf-RooObyad8_EjkVKKu2LXrNEQziAGBqnIIJshNStjIWaf0ZedguFZwCIx9&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=8JQO1JgegWYGCCH_JxRyAQ&_nc_ss=7b2a8&oh=00_Af4mKn1kklJUus1sHBPgMp925Z02ofTYdNiMNwNkeXncXg&oe=6A153EC1"
      ],
      content: `“Older men declare war. But it is the youth that must fight and die.”
— Herbert Hoover
● From a biological perspective, war is not something uniquely human.
It is a behavior we share with other species,  just more destructive.
In ecology, ecological interactions/relationships between organisms are well defined:
1) Mutualism
Both organisms benefit (+/+).
• Bees and flowers
• Clownfish and sea anemones
Cooperation leads to survival, growth, and stability.
○ Human version:
Trade, scientific collaboration, medical and technological progress.
2) Commensalism
One benefits, the other is unaffected (+/0).
• Remora fish riding sharks
• Birds feeding near large animals
No harm, no real cost.
○ Human version:
Smaller economies benefiting from larger ones, systems where one side gains without damaging the other.
3) Parasitism
One benefits at the expense of the other (+/-).
• Parasites feeding on hosts
• Ticks draining blood
Survival through exploitation.
○ Human version:
Systems where a few benefit while others carry the cost.
Economic and political structures that drain populations.
4) Predation
One survives by eliminating the other (+/-).
• Lions hunting zebras
• Eagles catching prey
Survival through destruction.
○ Human version:
War.
Total domination justified as necessity.
5) Competition
Both sides lose energy fighting over the same resource (-/-).
• Deer clashing antlers
• Animals fighting over territory
Even the “winner” is weakened.
○ Human version:
Arms races, economic conflicts, wars that drain both sides.
● So what are we doing?
We are capable of mutualism.
Yet we repeatedly choose competition, predation, and parasitism.
• Economies strain
• People suffer
• Stability collapses
• Generations carry trauma
Even the “winner”:
• Loses lives
• Loses resources
• Loses time
So what exactly is winning?
● In nature, the most successful systems are not the most aggressive.
They are the most balanced.
Maybe intelligence isn’t about domination,
but about choosing cooperation over destruction.
Because right now,
we are not acting like an advanced species.
We are behaving exactly like organisms fighting over limited resources just with better weapons`
    },

	{
      title: "",
      date: "2026-03-06",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/648932930_1461008959150324_888456949918107212_n.jpg?_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=80e0D5rln1YQ7kNvwFiMvAS&_nc_oc=AdrsK-kWS2XKfh-Jqx4b8sibD2SageZgdk0eqYVgGN8qusvZj9f2i-soaw0WltXV4zc-LkH_T7Vj6jUIFz9ASlci&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=wy_IMas3fb4Ayta39oDqVg&_nc_ss=7b2a8&oh=00_Af5MjAOeqqOoXBIG94s1l7pLvfRQCct9nubEHXy_XTg_ig&oe=6A164A9A",
		"https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/648227234_1461009015816985_7085303653941571384_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=104&ccb=1-7&_nc_sid=833d8c&_nc_ohc=iykzw5KN7e4Q7kNvwG4PLXh&_nc_oc=AdqHqdHbo5YUBnjip6EJTXAoZeQGubmecIfJRyzQ4o_PI7KlbppLkz4PCuia1VVb8p3RTNpbcq9IR7o7jGRUT-0K&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=RZsWAtOZ0mAsJdtcW6ormA&_nc_ss=7b2a8&oh=00_Af4Yy43DZaEcxJ5Q96ZJRSXNs-_sz4oOoFhvDSHqtzbImA&oe=6A1625F0",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/648110622_1461009062483647_6454857814971800811_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=g8Owc68rIcsQ7kNvwFHeRDL&_nc_oc=AdrYjR0iJQJF_2dn7l2YwC8-LpR4psWcy13Emk_8tG0K4aT3YzWLd9VShdIDcmAXkmMFq2Lh3wNO4LRWUO1zfzUy&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=iLDSfmHkQpJYqpoHSIn5JQ&_nc_ss=7b2a8&oh=00_Af4_9i2dmfjONwVeXkVEr9HQjKp4pwx6m_CblJ1-Deh9BA&oe=6A165030",
		"https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/648235932_1461009102483643_8921730724759370631_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=102&ccb=1-7&_nc_sid=833d8c&_nc_ohc=WZvFhZhwS8EQ7kNvwHphYM9&_nc_oc=AdrcPaVgUoQEQPJhJs8yE7lKhLzK6Sv-H3y4N7X7k-JCmkXeJdEWthWxagBCcEDmiw3PS3Yc4E2x7lHO5eT_s9uW&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=fIKA0jAmMiTLRMuAeu0cBA&_nc_ss=7b2a8&oh=00_Af5l6aFEDoxQdgx-7_6wCW1eKNQ-BJEezIL_SXQk5x_vKg&oe=6A1656B7",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/647284754_1461009149150305_3158920022225267873_n.jpg?_nc_cat=108&ccb=1-7&_nc_sid=833d8c&_nc_ohc=yIrt6ezRRXEQ7kNvwGyi5C5&_nc_oc=AdoelhrXCxlAwZdmzaC1nhgop8k4LzhxwOtOb9zypjLth3i9uo6mb3WD6r_XuM_6Js4uklHk_zcBpMVLc4RLy0sa&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=YAtaB51sLCUVF0lkt8pC1Q&_nc_ss=7b2a8&oh=00_Af4yzesBnZpe6vHbUH7YVB30mR6t7JWi-nQra8fTi3Fwtg&oe=6A1655A9"

		],
      content: `“There are no facts, only interpretations.”
— Friedrich Nietzsche
● We often assume humans experience reality in the same way: same senses, same thoughts, same perception.
But neuroscience suggests something very different.
Small neurological variations mean that two people can experience the same moment in completely different ways.
Here are a few fascinating examples:
1. The Inner Monologue
Some people constantly hear a voice in their head narrating their thoughts.
Others don’t.
Research using experience sampling methods by psychologist Russell Hurlburt suggests that many people experience little or no internal speech during thinking.
Instead of words, their thoughts may appear as:
• abstract concepts
• visual imagery
• emotional impressions
• intuitive understanding
The neuroscience
Inner speech activates the brain’s language network:
• Broca’s area (speech production)
• Wernicke’s area (language comprehension)
• parts of the Default Mode Network
When people rely less on internal speech, thinking tends to recruit more activity in:
• visual cortex
• parietal regions involved in spatial reasoning
• sensorimotor networks
In simple terms:
Some brains think in language,
others think in images or raw concepts.
2. Hearing Someone’s Voice When Reading Their Message
When you read a message from someone you know, do you hear it in their voice?
Some people do.
Others simply read silently with no auditory simulation.
This phenomenon involves auditory imagery, where the brain recreates sounds internally.
The neuroscience
Even without actual sound, the brain activates regions involved in hearing:
• Superior temporal gyrus (auditory cortex)
• the phonological loop in working memory
• voice-memory networks in the temporal lobe
Your brain is essentially simulating the speaker’s voice from stored memory patterns.
So two people reading the same message may have completely different internal experiences.
One hears a voice.
The other reads silent symbols.
3. What You See When You Close Your Eyes
Close your eyes.
Some people see pure darkness.
Others see:
• flickering lights
• moving dots
• geometric patterns
• visual “static”
This phenomenon is often related to phosphene activity.
The neuroscience
Even in total darkness the visual system never fully shuts down.
Spontaneous neural activity continues in:
• retinal cells
• the lateral geniculate nucleus (LGN)
• the primary visual cortex (V1)
This background activity creates a faint internal visual field sometimes called Eigengrau — the brain’s intrinsic “dark gray”.
In other words, your brain can generate visual signals even when nothing is there.
4. Aphantasia vs Hyperphantasia
Ask someone to imagine an apple.
Some people see a clear mental image.
Others see nothing at all.
The inability to form mental images is known as aphantasia.
At the opposite extreme is hyperphantasia, where mental images can be extremely vivid.
The neuroscience
Mental imagery depends on communication between:
• prefrontal cortex
• visual cortex
• hippocampus
Strong connectivity produces vivid mental images.
Weaker connectivity results in conceptual thinking without visual imagery.
So when someone says:
“Picture this in your mind.”
There is a real possibility that your brain literally cannot.
5. Pure Abstract Thinkers
Some people have no inner voice and no visual imagery.
They do not hear words.
They do not see images.
Yet they still think.
These individuals rely on what researchers call unsymbolized thinking, thoughts that exist as raw meaning without language or mental imagery.
The neuroscience
This form of cognition likely relies heavily on:
• prefrontal cortex abstraction networks
• parietal association cortex
• large scale conceptual processing systems
Instead of translating ideas into words or pictures, the brain processes pure semantic structures.
Thought exists before language appears.
6. Thinking About Thinking
Another difference between people is metacognition-the ability to think about one's own thinking.
Some people constantly monitor their thoughts:
They analyze their reasoning.
Question their assumptions.
Observe their own mental processes.
Others simply think and act without this additional layer of reflection.
The neuroscience
Metacognition is strongly linked to activity in the prefrontal cortex, especially:
• anterior prefrontal cortex (BA10)
• dorsolateral prefrontal cortex
These regions help the brain evaluate its own cognitive processes, essentially allowing the mind to observe itself.
This is why some individuals naturally engage in deep self reflection, while others rarely question how their own thoughts are formed.
● Same species but wired differently.
Different neural architectures.
Different internal realities.
And the strangest part is this:
You will never fully know how another person’s mind experiences the world.`
    },

	{
      title: "",
      date: "2026-02-20",
      photos: [
        "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/639530198_1449458890305331_1266293927328370909_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=104&ccb=1-7&_nc_sid=833d8c&_nc_ohc=VWaXE3JgyqoQ7kNvwHs6wIj&_nc_oc=Adq4YBlUwWaJx7DkBOPI8bq10_mEHi7f7_Vy8Y-dHKMqJQ_Yqb7JYGEsU3gvrBtB_713L34k0e88eLrqpeFSG9b7&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=dEpTAn6jpY_vw1-F2eKwog&_nc_ss=7b2a8&oh=00_Af5bbZjFF9qxACBrWsOitObGCAykkUpo7Fl4r1V4ZfKRcw&oe=6A164E9F",
		"https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/637892745_1449458933638660_2950119683615042965_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=IrUOC-eK8vIQ7kNvwFMi8aZ&_nc_oc=AdpFvQFgXYdx2vxGoKYpp5uWzlLxCwTlyRqNQIo9AoW9kavRKYyfyrUUJIuDivMCg6bjXuBxaEhconmiPhDMB_pV&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=PiDkO_H1Ql3Kmm3UNme0uw&_nc_ss=7b2a8&oh=00_Af6SSmEYXvKQlcpeJYoQEg4ft7a0uMP-kj-fLclLbLWK7w&oe=6A165491",
		"https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/637673344_1449458980305322_2932579773881633366_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=102&ccb=1-7&_nc_sid=833d8c&_nc_ohc=WhMA5gFSTUsQ7kNvwFLlFIO&_nc_oc=AdrrcNEiR16p5JsaPbp-b3BPJ2vKj_1qbMbMfZ5V5qRXUxW8oxqUwcRvqqBQnd6dFumns23N-5jDbXh0wGiN0wqi&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=faTV_rmGg6qKhl_xDfuJZg&_nc_ss=7b2a8&oh=00_Af4tC74dwSTsXFBRJjQv4_f-gj_bficuGUu66H5aip9HrQ&oe=6A165180",
		"https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/videos/rickMorty.mp4",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/637858395_1449459023638651_3638464709219369847_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=MSl8VjFN9VYQ7kNvwHggZTY&_nc_oc=AdpDShpjqxq02snE_Po4iJyQHgSyFJe0VthevfOUyxGuKfvDH3Ptvc83xX78jUP-wMSep56Usebr4PbKvtHGkJ7J&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=RlrR9zBe18-fT6WESih4tg&_nc_ss=7b2a8&oh=00_Af7cED4ZJdle31Eyvh1BC6iYkY774McVgYOhUb7gLhSZ_A&oe=6A1632D3",
		"https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/639718115_1449459066971980_7946111619032921560_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=101&ccb=1-7&_nc_sid=833d8c&_nc_ohc=lJStrO4Nf6QQ7kNvwGf4JP8&_nc_oc=AdqO3vsoFV8TEWRxYW2CIjgVMeqp3W9trUu8WZZsym01-EyKzERur5wY2dXmG_P2C9_SNBZkoMNKRSwmBMVR3JdR&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=hQLU9TW4ED1lBRFzm1WhVA&_nc_ss=7b2a8&oh=00_Af5rf8H-8n4ZaX4qAOWNO0qdvRWEVBBpATU6oucxuzSdLA&oe=6A164A87",
      ],
      content: `● “Man can do what he wills, but he cannot will what he wills.”
— Arthur Schopenhauer
Schopenhauer argued that our desires are not freely chosen.
We experience them. We act on them.
But we do not author them.
Behind romance, longing, and passion, he saw something impersonal:
The Will to Life — a blind force pushing organisms to reproduce.
You think you’re chasing happiness.
Nature is chasing continuation.
● In The Selfish Gene, Richard Dawkins reframed evolution at the genetic level.
Genes are the primary units of selection.
Organisms are vehicles.
• Your body is temporary hardware.
• Genes are long-term software.
Natural selection keeps gene variants that increase replication probability.
Not happiness. Not morality.
Replication.
● Over millions of years, gene variants survived if they produced brains that:
• Release dopamine during attraction
• Release oxytocin during bonding
• Increase testosterone and estrogen for sexual motivation
• Trigger jealousy to reduce mate competition
• Cause distress when socially isolated
Those emotional systems increased reproductive success, so they persisted.
Romantic love feels transcendent.
Biologically, it is a neurochemical reinforcement loop.
Early stage attraction:
High dopamine. High norepinephrine. Low serotonin.
Obsession. Energy. Intrusive thinking.
Long-term bonding:
Oxytocin dominance. Reward circuitry stabilization.
The intensity fades because long-term survival requires stability, not obsession.
Evolution optimized for reproduction and offspring survival, not lifelong fireworks.
● From the gene’s perspective:
• You fall in love
• You reproduce
• You invest in offspring
• You age
• You die
The genes continue.
The organism is expendable.
Schopenhauer suspected this philosophically.
Biology replaced metaphysics with molecular detail.
● Rick and Morty puts it bluntly:
“Love is just a chemical reaction that compels animals to breed. It hits hard, then it slowly fades.”
It’s comedy.
But the biology tracks.
Intensity initiates the cycle.
Bonding stabilizes it.
Reproduction completes it.
DNA does not care about your story.
It cares about persistence.
● But if genes are “selfish,” why do some people choose not to reproduce?
Because the selfish gene is a metaphor — not a dictator.
Genes bias tendencies.
They do not enforce obedience.
Evolution operates at the population level, not the individual level.
Natural selection does not require every organism to reproduce.
It requires enough of them to.
Variation is built into the system.
Some individuals experience strong parental drive.
Others prioritize autonomy, abstraction, or long-term intellectual goals.
The same evolutionary process that built reproductive impulses also built self-reflection, contraception, philosophy, and long-term planning.
A brain complex enough to understand evolution is complex enough to override parts of its own programming.
Opting out of reproduction is not a defect.
It is a possible outcome of variation within the system.
Genes do not plan, they persist statistically.
And sometimes, the organism becomes aware of the game`
    },

	{
      title: "",
      date: "2026-02-17",
      photos: [
        "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/634004957_1447244643860089_4188813901775030939_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=108&ccb=1-7&_nc_sid=833d8c&_nc_ohc=odfk4mIcjyUQ7kNvwFfNZj-&_nc_oc=AdrxmHirYgTZmJWusj6ZKzSuQtE4ZVZqYxcKQ4y9mzWvfXksx3ONBhFrtr52DTczi5W8UtjlEBTPoIMZAtrkkTRX&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=8ThtTBZfRUZUkbEaPHa9iQ&_nc_ss=7b2a8&oh=00_Af6vXl5byrFUEQttB6Uhvaots4jr6Qg8B4xbL3RLLMGUYQ&oe=6A163625",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/634729761_1447244673860086_2690182008708935401_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=103&ccb=1-7&_nc_sid=833d8c&_nc_ohc=qObkegvuAPAQ7kNvwGk86bU&_nc_oc=AdrGaRhLPm8urK_IWj_k1UVtskOpZK9pfCBUxvtCxEzvM56JlKbqvb3L_A5KV20JC_lXk2A0S-1ir8pKT06su1lo&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=rjGOeaWahxKtnKAKHAexPA&_nc_ss=7b2a8&oh=00_Af7qwmzfQBiufptZdT7taW-_ZaDNy_q3bX7aF19_pRH5Yw&oe=6A164BCA",
		"https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/636702202_1447244717193415_7309858042000323493_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=46VoJmRJupQQ7kNvwFAVFZb&_nc_oc=AdoEFRAaxduiicqeESPHq4CLj_eVcF_pJUeUTlIBLLSot99jKwJt4VGk8SBPSE7luFJFZP8VO8Q6XDSYFAokInFM&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=Ru9GmR92X4F339keLdBc1w&_nc_ss=7b2a8&oh=00_Af6rixAdh7VsjnmCOJlWfuH-qzol4gxCPNEbFrN5t25XWg&oe=6A165F36",
		"https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/636702202_1447244717193415_7309858042000323493_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=46VoJmRJupQQ7kNvwFAVFZb&_nc_oc=AdoEFRAaxduiicqeESPHq4CLj_eVcF_pJUeUTlIBLLSot99jKwJt4VGk8SBPSE7luFJFZP8VO8Q6XDSYFAokInFM&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=Ru9GmR92X4F339keLdBc1w&_nc_ss=7b2a8&oh=00_Af6rixAdh7VsjnmCOJlWfuH-qzol4gxCPNEbFrN5t25XWg&oe=6A165F36",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/636004108_1447244757193411_4932112631184195208_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=108&ccb=1-7&_nc_sid=833d8c&_nc_ohc=p-jCnHcq5xgQ7kNvwHv7Uiz&_nc_oc=Adr-MUNpd2qL4WN95iehAtaXlPqJ5x45MdoeOE6GoIjci2pKTvem10Xz0Eh-fCVlQL2YbDLZ4mvO4SQ6ZLrKualI&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=DTcKzsk0kqb9xjjVDgd_hg&_nc_ss=7b2a8&oh=00_Af71bvE4Wfa_BU-aih0N0Qz18BIyg7T328rFG9u59TvM-Q&oe=6A1657C6",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/636859762_1447244793860074_4006619208319432657_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=108&ccb=1-7&_nc_sid=833d8c&_nc_ohc=L4wbQc-YIZMQ7kNvwGxzqec&_nc_oc=AdpWQbgAexXzRB6bHRmxDl_jkV699k0HHctdM6jaBECUJ9vY0bRkcHyUFQ8CroHgqDJY1k0CfaT56-HOnyCKdbIe&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=HMoKBXuvG1x4IGOPjLLwYA&_nc_ss=7b2a8&oh=00_Af4CAy3w0toRw-8xH_w58Oam_DLpFjRuacyWvApKisOZtw&oe=6A166492"
      ],
      content: `● Before Rome, before Athens, before most religious legal systems.
There was Babylon.
One of the earliest centralized empires in Mesopotamia, built between the Tigris and Euphrates rivers.
● one of its most famous rulers was:
King Hammurabi 𒄩𒄠𒈬𒊏𒁉
Ruled around 1792–1750 BCE.
He expanded Babylon from a city-state into a regional empire and unified different populations under one standardized legal system.
Instead of tribal revenge, he introduced centralized law.
That was revolutionary for its time.
● How do we know?
In 1901, archaeologists discovered a 2.25 meter basalt stele in Susa (modern Iran).
On it:
A relief of Hammurabi receiving authority from the god Shamash
282 laws written in Akkadian cuneiform
Because cuneiform had already been deciphered in the 19th century, scholars translated it using thousands of other Mesopotamian tablets.
● Some of his laws
1) Trial by river
If accused without proof: Throw the accused into the river.
If they drown → guilty.
If they survive → innocent.
2) Class based Justice
Three main social categories:
Awilu (elite)
Mushkenu (commoner)
Wardu (slave)
Same crime = different punishment depending on status.
3) Severe penalties
The death penalty applied in many cases, including helping a slave escape.
● How he influenced cultural norms?
Hammurabi didn’t invent Middle Eastern culture.
He codified existing norms and made them state law.
Patterns that appear in his code also appear later in:
• Book of Exodus
• Book of Leviticus
• Book of Deuteronomy
Examples include:
• Retributive justice (“eye for an eye”)
• Property compensation laws
• Patriarchal inheritance structures
His model reinforced:
Hierarchy, Male guardianship, Honor-based logic.
Over centuries, these structures merged with religion, empire governance, and later legal traditions.
He does not directly control modern society.
But he represents one of the earliest preserved foundations of regional legal logic.
● Hero Then, problematic Now.
By our standards, many of his laws are unacceptable.
But history isn’t about judging the past emotionally.
It’s about understanding why systems worked in their timeline.
Hammurabi wasn’t a myth.
He was a ruler who carved law into stone.
He didn’t create morality.
He institutionalized power.
And when power is written into law,
it shapes civilizations for centuries.`
    },

	{
      title: "",
      date: "2026-02-15",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/633957816_1445568450694375_2512522694198968667_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=qkX6s39dQWwQ7kNvwHt_BOa&_nc_oc=AdpeK3LK57NFW5n90A0NQx3dAur9qV-_QAQOHyRmSv5w8vSGMGEoHPBv7rpQ_KaXKAnYFBvODhhTSeLjvAAd6J7-&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=ozklekOJ3aw_GUQep0LcsQ&_nc_ss=7b2a8&oh=00_Af5vLRvrf_QmngtNOLV8K5DbB8cliN3HJ1_SlBRVHGxI0g&oe=6A164D72",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/636831678_1445568504027703_8164082720467031877_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=R0oAtbXH6T8Q7kNvwFMLOeD&_nc_oc=AdrJ1JmkKAmQ8rrl_-HPSUVRD5100IeDQu3_OOLkCabD71KoKLNr-t82HjsTNBcDcZxbWH57vcfs3On9Kxdw3SLQ&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=n6zcXcMTmMp6g8ynYLFxzA&_nc_ss=7b2a8&oh=00_Af7_Z52iXMFxPQQco1uOReuBA0ZT9ZTIgpLE0QvRZg2w9g&oe=6A1650D8",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/634261320_1445568550694365_5283966830516589904_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=fCoOMv0qrqEQ7kNvwE68nwP&_nc_oc=Adp_8GWxSCmzF0RKyQrabauEBw_hDjbJH6XjA-hpsY7WB6mjfEIFjFsflckYOOcVHzBxNLX490N_yvX5ajSWvz1k&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=u5a9YbSEjHPCXb0_r7j6Fw&_nc_ss=7b2a8&oh=00_Af5w9NEYoaYTy_NztnRP1mi0t8xh3m7m4oy0Bq98_-Up7w&oe=6A16634E"
      ],
      content: `● Abu al-Ala al-Ma'arri was born in 973 CE in Ma’arrat al-Nu’man, Syria.
He lost his eyesight at the age of four.
But blindness never limited his intellectual vision.
He became one of the most brilliant poets and philosophers of the Islamic Golden Age.
He lived in extreme simplicity.
He refused luxury.
He refused power.
He refused conformity.
He even refused to consume animal products because he believed harming animals was immoral, an ethical stance centuries ahead of its time.
He described himself as “a prisoner of two prisons”: blindness and isolation.
But history knows him as something else:
A free mind.
● Al-Ma’arri questioned inherited beliefs.
He criticized blind imitation.
He placed reason above tradition.
He openly expressed skepticism toward organized religion and argued that many people follow beliefs because they inherit them, not because they examine them.
In the 10th–11th century, that was intellectual rebellion.
Some called him a heretic.
Others called him dangerous.
He was neither, he was honest.
● Despite his sharp criticism of society, Al-Ma’arri deeply admired Al-Mutanabbi, one of the greatest poets in Arabic history.
When scholars attacked Al-Mutanabbi for his pride and boldness, Al-Ma’arri defended him.
He wrote detailed commentaries explaining the linguistic precision, rhetorical mastery, and philosophical depth of his poetry.
The man who questioned everything still recognized greatness.
He did not defend popularity.
He defended excellence.
● In Risalat al-Ghufran, Al-Ma’arri imagined a journey through the afterlife, meeting poets in Heaven and Hell in a satirical, philosophical narrative.
Centuries later, Dante Alighieri would write the Divine Comedy.
Many scholars argue that Al-Ma’arri’s work may have influenced Dante’s vision.
Long before Europe turned metaphysical journeys into epics, Al-Ma’arri had already done it.
● Al-Ma’arri believed that life carries unavoidable suffering.
Because of this, he saw bringing children into the world as morally questionable.
He expressed this idea in one of the most powerful lines ever written in Arabic:
“This is what my father committed against me, and I committed it against no one.”
"هذا ما جناه أبي عليّ وما جنيتُ على أحد"
In one sentence, he summarized his worldview.
Existence is imposed.
Suffering is inherited.
And he chose not to pass it on.
He never married.
He never had children.
Not out of bitterness but out of principle.
● Al-Ma’arri returned to his hometown and lived in intellectual isolation, refusing gifts from rulers and maintaining independence until his death in 1057 CE.
Thousands attended his funeral.
Even those who disagreed with him respected his mind.
Abu al-Ala al-Ma’arri was not ahead of his time.
He was beyond it.
Blind, yet visionary.
Isolated, yet universal.
Controversial, yet enduring.
A thousand years later, his questions still unsettle comfortable minds.
That is not controversy.
That is legacy.`
    },

	{
      title: "",
      date: "2026-02-13",
      photos: [
        "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/633951649_1443639570887263_3322388028688304568_n.jpg?_nc_cat=100&ccb=1-7&_nc_sid=833d8c&_nc_ohc=GZtsws-FoIwQ7kNvwFVPVDE&_nc_oc=AdoVMdIJhGGduVdwwclr94qC1712mXW_BbpjhCHG8q2kZokTnPbGfcr6R1RD7X5uc2o7-TiJyXIJ-PSCJk2hjevy&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=UftgArj9Ew7kubo0Gqbekw&_nc_ss=7b2a8&oh=00_Af7Nsj2hQVoVhwKRFNStUtnOJkPurBVi_bXaLPlIaGzSdA&oe=6A166217",
		"https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/633723251_1443639604220593_5774664966597379914_n.jpg?_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=9h5GOzF2CJgQ7kNvwHU9NmP&_nc_oc=AdoA8XA8a3itnvJwQlEPkBPHaT3nUvKBlQ_MIXIDfpUk5L5STc0CD9_DdqSJVZuTMzz_xhVressGp3yZa8AQROZG&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=zbVr2L0N0Ix3_EONmtuBzg&_nc_ss=7b2a8&oh=00_Af5uNFEeWglZDtefLUvwJEBSFtOoZCraVPi1_Ls5yuaJxw&oe=6A16430F",
		"https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/634003435_1443639630887257_8992111416541500696_n.jpg?_nc_cat=100&ccb=1-7&_nc_sid=833d8c&_nc_ohc=tsARVxiCKuIQ7kNvwGb6-Qy&_nc_oc=Ado5PBzHL7rdhqqWnoeAUEHWaahiaKSqLdViK8bQtCTeI8ODIMTGpArOagvTUKFHS9qdnp1HnQ2M_pVmn6vE4Eqr&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=uTlzPowu2eq2i3zCxvhuBQ&_nc_ss=7b2a8&oh=00_Af4Ql-EhVTBqlSuAW2jjQjeinrKmfUeAXoUSr9xbuMVw2A&oe=6A165834",
		"https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/633391658_1443639667553920_445477678501672234_n.jpg?_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=rxFeDkf2RX4Q7kNvwFVkQp9&_nc_oc=AdqCz9-rOJ0nfllvOhdo4jbQ1Ar_HqG6dLRivSswS-K3nYCkO5d9EhZyyCCm8iJ1mZ_9mZLIMg7vxZMbm_PjNeTh&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=10OcBUXtYZfyiiBB_jKpQg&_nc_ss=7b2a8&oh=00_Af5XBsUlo0iGhusJlP8gQKSCPBfsklLp-3eUHt0HE7MRvw&oe=6A16557D",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/632542058_1443639710887249_8967011349547695897_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=qKIPI8oR2U4Q7kNvwFub_DU&_nc_oc=AdrWU1wd32eYyl_yNGSuSi9T7MT5wLmFuvwjUbsogRmwmnDxFxe7zpldFo4-RKnCmAGwl_nGLu8KgEET79usy8Nl&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=MwKNehkt6gOk2LxQ4D2Fow&_nc_ss=7b2a8&oh=00_Af4f9c_55MwzwnS6sNcovu40QrwDmqFY7eCB4_yF83DPag&oe=6A164A79"
      ],
      content: `● Who Were the Neanderthals?
 And Why Do They Still Live Inside Us?
Neanderthals (Homo neanderthalensis) lived in Europe and Western Asia from about 400,000 to 40,000 years ago.
They were not primitive “cavemen.”
They were human, just a different branch.
● Were They Stronger Than Us?
Short answer yes.
Neanderthals were:
• Shorter but extremely robust
• Thick-boned and heavily muscled
• Adapted to Ice Age cold
• Likely stronger in upper-body power than early Homo sapiens
They hunted large animals at close range in brutal climates.
Physically, they were not inferior.
● Did They Have Bigger Brains?
Yes, on average, Neanderthals had slightly larger cranial capacity than modern humans.
However, brain size alone does not determine intelligence.
What matters is brain organization, neural connectivity, and cognitive flexibility.
Neanderthals:
• Used complex tools
• Controlled fire
• Buried their dead
• Cared for injured individuals
They were cognitively sophisticated.
There is no solid evidence that they were either smarter or less intelligent than Homo sapiens.
● What Did They Eat?
Mostly:
• Mammoths
• Bison
• Deer
Stable isotope studies show they were heavily meat based, sometimes even more carnivorous than early Homo sapiens.
They were Ice Age apex hunters.
● Why Do We Have Their DNA?
 Because we met them.
When Homo sapiens left Africa around 60–70 thousand years ago, we encountered Neanderthals in the Levant and Eurasia.
And we interbred.
Today, most non-African humans carry about 1–2% Neanderthal DNA.
That is genomic evidence of contact.
● As David Reich explains in Them and Us
Human history is shaped by repeated population mixing.
There is no biological purity.
Ancient humans mixed with Neanderthals, and later populations mixed again and again across continents.
Our species is the result of contact not isolation.
● My Personal Result
My own data shows:
• Less than 2% Neanderthal DNA
• More Neanderthal variants than about 5% of users in that database
That doesn’t mean I’m “5% Neanderthal.”
It simply means I have slightly more Neanderthal DNA than some tested individuals in that database.
I’m still overwhelmingly Homo sapiens.
● What Did We Gain From Them?
 Some inherited Neanderthal variants helped early humans survive outside Africa:
• Immune adaptations to Eurasian pathogens
• Skin and hair traits suited for colder climates
• Fat metabolism differences
• Variations in pain sensitivity
Evolution retained useful variants and removed incompatible ones.
Selection is efficient.
● Why Did They Disappear?
There is no single proven cause.
However, the most widely supported hypothesis suggests that Homo sapiens’ larger social networks, higher population density, and greater cultural flexibility provided a long term advantage.
Other contributing factors likely include:
• Climate instability
• Small Neanderthal population size
• Inbreeding and genetic load
• Partial absorption into Homo sapiens populations
Natural selection does not simply reward strength.
It rewards adaptability in changing environments.`
    },

	{
      title: "",
      date: "2026-02-12",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/633517313_1442661017651785_5374880827036975741_n.jpg?stp=cp6_dst-jpg_s590x590_tt6&_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=9SJJ5vLoedsQ7kNvwGj9oAK&_nc_oc=Adqypt3Vthnbp9NQwPKZJp_ByR5SaugTaE1AfDqhFQzPnQSLgj0hMRyDgQV48mCIB3_UGUHLL_jbr3uhaHrY-NBn&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=x8sTvCIbqwn5swNC68zz4Q&_nc_ss=7b2a8&oh=00_Af4MZ3SfSDTpNH2jBlx2u9U_dYhXUE3PJzdSAOxVuIWDng&oe=6A153FF3",
		"https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/633776484_1442661060985114_508234198740240756_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=101&ccb=1-7&_nc_sid=833d8c&_nc_ohc=_ShWYznjOyUQ7kNvwGaBqBg&_nc_oc=AdqPy9ZkRL7-5zwQXoLxoVEMrRITwHyst0meixLot8erhmbS4OSpRbg0ciJr5bsaybStFiBpSV5ov-OwVWMJF5V3&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=EAS1ZBmDfgJVLh09X9J1GQ&_nc_ss=7b2a8&oh=00_Af5BniJQ7Wv-T-syN2eQ5xVjul4JntLIHSIdBLrt_gSl_Q&oe=6A164006",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/633409862_1442661104318443_609572429480855724_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=MenU_M2HkUkQ7kNvwHhetwu&_nc_oc=AdoSMHa9DPHQMsHIMl0tldtvwRULNMWIhorafmoFFTxluSSN8n4ebunXB7n9CfNkgn6OU_NPSDLpKKcr33vWVvgW&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=URitcXnvawD4QD11QirbsQ&_nc_ss=7b2a8&oh=00_Af4AWe7pm5Pp7SyWGwNezmLgkUZLspUqgP_z0PjyOVMMUA&oe=6A166CB6",
		"https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/630903638_1442661180985102_1615429845461689845_n.jpg?_nc_cat=110&ccb=1-7&_nc_sid=833d8c&_nc_ohc=ZUERxotHq6QQ7kNvwE8wjrJ&_nc_oc=AdoHVbnD_4Es_vrbnZ5NPfu24ui7niuXPdystl5jurFIjlfLga8Da4NNhSfJcZQaP5bFcCC3faT8Eiwb6gZmuZLK&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=HmemoFe8f54yObWeDQkfRw&_nc_ss=7b2a8&oh=00_Af6KqhUwfWA02cyeLgRJcIrsyY8TPGhW3-dgSgN_vtNCEA&oe=6A166745",
		"https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/634360265_1442661230985097_2067381098377169539_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=101&ccb=1-7&_nc_sid=833d8c&_nc_ohc=w1-Sg6AP1NoQ7kNvwH4Lo_3&_nc_oc=AdoBIfQ_RuEjSGZdXZ326VeNA-MDOaeVTRKVRSSNs-1YBB9KNeeEpjF8SN7ZL_wn7Ywb6m7SFaMA3LbWQUEYCEr5&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=5nwmwU00B87k7eju7anJPA&_nc_ss=7b2a8&oh=00_Af4ukMtrFXjdvFW7jwE33Zpi4PA77WT8vetZMLhTlr1cSA&oe=6A164EF9"
      ],
      content: `● “Free will is an illusion.”
— Sam Harris
We heard this quote before but is it?
biology forces us to at least examine it seriously.
● Modern behavioral genetics shows that personality traits are partially heritable. Large twin studies estimate:
• Empathy: roughly 30–50% heritable
• Neuroticism: ~40–50%
• Agreeableness: ~40%
• Stress reactivity: significantly influenced by genetic variation
● This does not mean DNA determines behavior with certainty.
It means it shapes baseline tendencies.
Specific gene variants have been statistically associated with social and emotional traits:
• OXTR (oxytocin receptor gene) → social bonding and empathy
• SLC6A4 (serotonin transporter variants) → emotional reactivity
• DRD4 → novelty seeking
• MAOA variants → impulse regulation under certain environmental conditions
So part of what we call “personality” is biologically scaffolded.
● Then there is generational trauma.
What people call “ancestral trauma” is better understood through epigenetics.
Epigenetics refers to biochemical modifications (such as DNA methylation or histone modification) that alter gene expression without changing the DNA sequence itself.
Severe stress exposure has been shown, in both animal models and some human populations, to produce epigenetic changes in genes related to stress regulation, including glucocorticoid receptor pathways.
○ Research involving descendants of Holocaust survivors and individuals exposed to the Dutch Hunger Winter suggests that stress-related epigenetic markers may, in some cases, persist across generations.
This does not mean we inherit memories.
It suggests we may inherit altered stress-response sensitivity.
In other words, even our stress thresholds may be partially shaped before we are born.
● How can scientists “read” these tendencies?
DNA testing platforms analyze SNPs (single nucleotide polymorphisms) and compare them to large genome-wide association studies (GWAS). If certain variants are statistically associated with a trait across large populations, a probabilistic predisposition score is calculated.
It is not prediction of destiny.
It is statistical likelihood.
For example, some of my own DNA-based trait results include:
• Empathy- high tendency
• Open minded- high tendency
• Gratitude- high tendency
• Conscientiousness- high tendency
These results do not mean “this is who I must be.”
○ They reflect genetic variants associated with differences in oxytocin signaling, serotonin transport, dopaminergic regulation, impulse control pathways, and attentional modulation networks.
● None of these are moral verdicts.
They are neurobiological tendencies.
Neuroscience further shows structural and functional variability in empathy related circuits, including the amygdala, anterior insula, and medial prefrontal cortex. Some individuals are measurably more reactive to others’ suffering at the neural level.
If:
We do not choose our genes,
We do not choose our baseline neurochemistry,
We may inherit stress-response modulation,
And our emotional circuitry varies biologically
Then how much of who we are is chosen?
Free will may not mean choosing our traits.
It may mean regulating tendencies within biological constraints.
The question is not whether biology influences us.
It clearly does.
The real philosophical question is:
Is constrained regulation enough to call it freedom?`
    },

	{
      title: "",
      date: "2026-01-31",
      photos: [
	  "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/625076261_1432715805312973_8684827414505144918_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=100&ccb=1-7&_nc_sid=833d8c&_nc_ohc=gIWzRIAmkFEQ7kNvwFNpgaN&_nc_oc=AdoUlYHAsvWsFZDV9P22FXjnjy7I-FgQ3wKAd4F0ftftEtoYTJPZDKO4B4YuMqeh0gPumBRsGvbGbJ-S_6iwdLlp&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=YgKF73ByqFlHMcg7LKUHqA&_nc_ss=7b2a8&oh=00_Af4oBh60ZR_NnT08wGRXbr6AAOtzvsqFRNvA9Qw-S5GjHg&oe=6A165D38",
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/623418499_1432715848646302_1326139515287797493_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=106&ccb=1-7&_nc_sid=833d8c&_nc_ohc=Y66L6Iq6LRMQ7kNvwGpzqHG&_nc_oc=AdoulhNMyPEg38BwOGK0FAAWwhHrltbmQMbGEmT23zfGQtdMELNr0GKFqtyRhq1rE6uuwu86HP0Du8fX8kYlHq0g&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=h8d4tDWtcc2kA10ZxQWBOw&_nc_ss=7b2a8&oh=00_Af6qG-qPp9UaktPAYu-A9DcHnni7HP4TYwqnQKmZVDpaPw&oe=6A163BB5",
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/624543565_1432715885312965_9206411966747950714_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=111&ccb=1-7&_nc_sid=833d8c&_nc_ohc=31DOrumasFEQ7kNvwF0vQnm&_nc_oc=AdqfDtpne2Y6NHkY67MBYjn2sFVTQo3HO9b2oQBNMSYRSrnOfNBfFmpyLcwbj3T12ae6xMUci5c3Z61qQe3zbqre&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=Pf66-IANOIJwpRmRWfP8vA&_nc_ss=7b2a8&oh=00_Af7cG9N2E6SpxMqkSups4WSe1MnGU9ZgaI1hNHG1scIdDA&oe=6A164757",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/623867601_1432715918646295_2724515636610455769_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=108&ccb=1-7&_nc_sid=833d8c&_nc_ohc=MT5D23UpvHgQ7kNvwGfB2q4&_nc_oc=Adppsg7qL7hYUeFcdHAnjsxqJPAHZRxccxzbgTCiMZGcWfuYDaZfazl-v35NWCJ5gDz8TsVWniDG2MW_rx8wQPWI&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=M-M5Ry9uuAGG_7PmLQHIkA&_nc_ss=7b2a8&oh=00_Af6azwxeWXH7mBSZ3HPuyTIFbrLaNe469K_35y-hTg1neA&oe=6A165652",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/623688721_1432715961979624_3802573185386293386_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=833d8c&_nc_ohc=uq6Won2gONcQ7kNvwGUpX1F&_nc_oc=AdrYspd1O26IOOWhn7F9SneQLMzmWC7tPApqxdJX7rwe_znbJlddM2b4UHTXBBqPR8xqFkt5l9GVuVURYaX-ccn6&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=JY9d8vXvoJ3UuE5bC1aV7A&_nc_ss=7b2a8&oh=00_Af5tglR00Rj-gwqWGF8uSvD24byXAXA12yOsKhCr1xyDJw&oe=6A163E6E"
	],
      content: `● People think morality is about right and wrong.
Science shows it’s mostly about how things make us feel.
Human moral judgment is not neutral or objective.
It is driven by fast, automatic emotional systems shaped by evolution.
Empathy is selectively triggered.
Features like large eyes, softness, symmetry, and fragility activate caregiving circuits in the brain.
That’s why killing a butterfly feels morally wrong
while killing a cockroach feels acceptable.
Same action.
Same outcome.
Different moral reaction.
That difference has nothing to do with ethics.
It’s aesthetic bias.
● At the center of this process is the amygdala.
A pair of almond shaped nuclei buried deep in the medial temporal lobe.
Its role is rapid threat detection and emotional salience.
it decides what matters and what is dangerous before conscious thought.
This same mechanism explains why killing a snake often feels justified.
Snakes strongly activate the amygdala, triggering an immediate fear response that occurs before reasoning.
Even infants and primates with no prior learning show heightened attention and fear toward snake like shapes.
Snakes lack neotenous features.
No big eyes.
No fur.
No facial expressions that trigger empathy.
So the brain reframes killing as prevention rather than violence.
The animal is no longer a living organism acting according to its biology
but a symbol of danger.
This is pre-moral judgment.
Reason comes later to justify the feeling.
● These shortcuts don’t stop at animals.
They scale directly to humans.
In-group and out-group bias follow the same neural rules.
Who looks familiar.
Who feels safe.
Who fits the dominant narrative.
Violence is condemned or excused not by what is done
but by who does it and who receives it.
● Friedrich Nietzsche identified this long before neuroscience caught up.
In Beyond Good and Evil, he rejects the idea of universal morality.
Good and evil are not discovered truths.
They are human constructions shaped by instinct, power, fear, and social utility.
Morality, for Nietzsche, is a language groups use to preserve themselves.
What is called “good” protects the dominant order.
What is called “evil” threatens it.
So when we decide who is a hero and who is a monster
we are rarely making a moral judgment.
We are making a psychological and political one.
Who can be harmed without discomfort.
Who can be dehumanized without guilt.
Justice isn’t blind.
Empathy is rationed.
● This framework is illustrated in popular culture by Garou, a character who rejects both “justice” and “evil” and exposes how societies manufacture monsters through selective morality rather than universal ethics.
"Good, evil I reject them both.”`
    },

	{
      title: "",
      date: "2026-01-29",
      photos: [
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/623366787_1430727495511804_6078028088306915671_n.jpg?stp=cp6_dst-jpg_s590x590_tt6&_nc_cat=110&ccb=1-7&_nc_sid=833d8c&_nc_ohc=88OrFSj9bMoQ7kNvwEPskP4&_nc_oc=AdqiAfDGW6po2a8Ig-juVftNvJcHAYxTCS8RE7HbNfZ_zJQHmNuvtrKykd8twLOyruMv4EUBDZzN3iYawfwubFIl&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=x8sTvCIbqwn5swNC68zz4Q&_nc_ss=7b2a8&oh=00_Af6XGh5auMStdQ3pHdlgERv4W6ZOLxtRXgxGue8p9fx4jQ&oe=6A155053",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/622354559_1430727538845133_1887765862963248826_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=OLiVgbN0i6cQ7kNvwFqn03A&_nc_oc=AdrWPppKeZb-Z0i_6NTPjly9zyRIj4JOrr266ob76mr9F9w3F8AXq2oHA30KyL13CgV22OjQa8cnGbvavHpyYtVi&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=OxBO3BB0Z_8RjEPXr9ut3w&_nc_ss=7b2a8&oh=00_Af7W5YtM3TheMniejyim0XKgLqRBnVK69zvrkIczNMnikw&oe=6A1653FB",
	  "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/622832235_1430727585511795_5795901868018353697_n.jpg?_nc_cat=101&ccb=1-7&_nc_sid=833d8c&_nc_ohc=OkGx0LdPBEcQ7kNvwEnapok&_nc_oc=AdoewNQ3a1F_xQrrGMjSmrO_6DAFPGZrUE4l3u81h57y_LKjMXbx1JuqiZ5zFedZkcIt0Ufst26NU0m1VJ0QTphD&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=eArZLJ5_6lMtQKVGamhWew&_nc_ss=7b2a8&oh=00_Af7wWMGjq8tTlN4Fzf5IXrUM4tvtyLa14GoR92CHrHPrCg&oe=6A165906"
	],
      content: `● Achondroplasia is the most common form of dwarfism and is a genetic disorder caused by a mutation in the FGFR3 (Fibroblast Growth Factor Receptor 3) gene.
○ FGFR3 plays a key role in regulating endochondral ossification, the process by which cartilage is converted into bone during fetal development and childhood.
Under normal conditions, FGFR3 acts as a growth regulator, it prevents bones from growing too fast or too long.
• In achondroplasia, a specific mutation makes the FGFR3 receptor overactive.
This means the “stop signal” for bone growth is stronger than usual.
As a result:
cartilage cells (chondrocytes) divide and mature more slowly
long bone growth is reduced
limb length is shortened relative to the torso
This primarily affects:
1) arms and legs
2) hands and fingers
3) certain parts of the skull base
4) Flat bones (such as those of the skull)
○ Achondroplasia does not affect cognitive abilities.
Intelligence, learning capacity, emotional development, and personality are completely normal.
The nervous system develops typically.
Any challenges are structural and physical, not neurological or intellectual.
○ Achondroplasia is inherited in an autosomal dominant manner.
About 80% of cases occur spontaneously, meaning neither parent has the condition
About 20% are inherited from a parent with achondroplasia
The condition occurs in approximately 1 in 15,000–25,000 live births worldwide.
This mutation is stable and well characterized it is not random chaos.
It is a known biological pathway behaving differently.
○ Common physical characteristics include:
shortened limbs with normal torso length
characteristic skeletal proportions
differences in spinal curvature
distinct facial bone development
Some individuals may experience medical complications such as:
1) spinal canal narrowing
2) joint stress
3) ear infections
4) breathing or sleep related issues
These are manageable medical considerations, not defining features of identity.
○ Modern medical research does not aim to “fix” the genetic mutation itself.
Instead, some therapies focus on:
modifying FGFR3 signaling
influencing growth plate activity
supporting limb growth through targeted molecular approaches
This includes research into customized growth hormone related and pathway specific therapies, designed to reduce certain physical challenges not to change who a person is.
● I wrote all this because of a unique kid named Waed who has Achondroplasia
● To my dear Waed
If you’re old enough to read this now, I want you to know something clearly.
You are a gifted child.
Yes, you carry challenges but they shaped strength, not limitation.
You don’t owe anyone explanations.
Not for your body.
Not for who you are.
You are beautiful.
And your personality is even more stunning.
I never thought I liked kids.
But you are the one who changed that.
The first time I held you, I felt something I didn’t expect unconditional love.
Even though you’re not my own, I’m your aunt, and I didn’t want to let you go.
You matter.
You deserve the best.
Believe in yourself.
And always know this:
your aunt is here.
Always supporting you.
Always loving you.
🤍`
    },

	{
      title: "",
      date: "2026-01-28",
      photos: [
	  "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/622372819_1430061928911694_7144097191142720109_n.jpg?_nc_cat=104&ccb=1-7&_nc_sid=833d8c&_nc_ohc=Ixp5cJYdmiYQ7kNvwGnVcMb&_nc_oc=AdrGUID-K8DsFsC1fmWal73gKwhtuNzpuNXZqmSQehTfKw6N1YrxBYAOQkEfraF4hZR0QWaUeEzcGkvLzH7l9oeU&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=luf-n-hnNCLkdBMvaomeZg&_nc_ss=7b2a8&oh=00_Af5XXYIU_P4nvoE3Oc9oCuaoaORtWYFv5c5IiF_0BWul4Q&oe=6A1658AE",
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/620029742_1430061965578357_290077111404656735_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=pRQo9hYvPyIQ7kNvwGArbi4&_nc_oc=AdqdfCKvTO4dWThCxtibqRlAI_JPz1ZExUpDXdBLHvmWXSy6ImY2htjQdC9QypwN4PkdEAKS5vSSLKUoF0TerXD7&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=lmWDR_w-Pc4wlW48cKMRBw&_nc_ss=7b2a8&oh=00_Af4gH7AVUAMmYV9foi2YAuw6BC-ChHLus__q8tqHdKR61A&oe=6A166BF7",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/619509583_1430062005578353_854053424816547939_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=103&ccb=1-7&_nc_sid=833d8c&_nc_ohc=ZcAchiGImt0Q7kNvwHK9gOF&_nc_oc=AdpATMo7a0wSmAwILjuliYBT66VHsOG9mReH-8R9W0iKFt311n65lSXyZOkBJfCQxWKua0Mj6KaZa6mSsbWgdKh8&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=gQTZd7aIhlefAIxpAY_2mg&_nc_ss=7b2a8&oh=00_Af7iBlVgH4vSh9fo1FfmkB39ABvFeIDmPLB91Z5osVRYtQ&oe=6A166231",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/623392411_1430062045578349_7067162944281550699_n.jpg?stp=cp6_dst-jpg_tt6&_nc_cat=103&ccb=1-7&_nc_sid=833d8c&_nc_ohc=6tI7W9iqHLoQ7kNvwHd2Q1n&_nc_oc=Adr1xiQTCwlK2kvh5U9jNIIaBv1rA9XTjIarLdSVvV0EJMQ3LlRo9jsC_QRVn1jj-MhhqNj2RNZXwOYzCfLE87g6&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=Jt6KfIiDNXL5mx5TzRMThg&_nc_ss=7b2a8&oh=00_Af74dIDzOZNiiEBIlXwXttZ3XQ4jVEHkIHmRHsfAS4yk8g&oe=6A163F1F"
	],
      content: `● As one of my favorite philosophers Friedrich Nietzsche said:
"Madness is rare in individuals, but in groups, parties, nations, and ages it is the rule."
●Trends are modern commandments.
Not argued, Not questioned, Repeated until they feel inevitable for example:
A doll.
A chocolate.
A face.
● Let’s talk about the face:
○ Fillers: what they actually are
Most cosmetic fillers are hyaluronic acid.
A molecule your body naturally produces.
That’s why people feel safe.
Biology doesn’t care about familiarity or marketing.
• Hyaluronic acid fillers work by binding water and expanding tissue.
They create volume by swelling, not by rebuilding structure.
That volume is not bone, Not muscle.
• Over time fillers can migrate they can accumulate they can persist far longer than promised
MRI studies have shown filler material years after it was supposed to dissolve, faces don’t age symmetrically.
What they don't know is that gravity always wins and biology adapts around interference.
That’s how “temporary” becomes permanent maintenance.
○ Botox: it blocks neuromuscular transmission.
No signal → no contraction → fewer wrinkles.
• In medicine, it’s a powerful tool its used for treating migraines, spasticity ,neurological disorders.
• In cosmetics, it’s sold as control over time but what are the long term side effects?
1) Muscles that don’t move atrophy.
2) Blood flow decreases.
3) Lymphatic drainage slows.
4) Other muscles compensate.
5) Facial balance shifts.
6) Expression flattens.
•Your face is not decoration. It’s part of your nervous system.
You’re not stopping aging.You’re redirecting it.
● Now the real issue: social pressure
What’s new isn’t injections.
What’s new is how aggressively non-participation is punished.
If you don’t inject
you’re told you’re “letting yourself go”
“not taking care of yourself”
“falling behind”
○ As Plato warned:
The greatest deception is believing the many are wiser than the few.
Some people fall in line.
Some resist.
Resistance is never called a choice.
It’s called ignorance.
● In conclusion:
Aging isn’t the enemy.
Thinking less because others are thinking less is.
Biology keeps records.
Social trends don’t erase consequences.
Just because everyone is walking the same path
doesn’t mean it leads somewhere safe.`
    },

	{
      title: "",
      date: "2026-01-17",
      photos: [
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/617688041_1420920749825812_2764981588927500391_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=KLzlsFZ2lQQQ7kNvwEZZRAa&_nc_oc=Adq137sn4aFASSM4bBqxmdaV2xo1vMoPwpLUTWsx-q0rhekxT23M1p9ygvO97JaPPe9YrswsRtTMGJ77tkCDv1Oe&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=ThrbdVywUataPYYfVv6M1Q&_nc_ss=7b2a8&oh=00_Af5CR8g8es4IpWCEoEqIyqH2JPldr0P1a6vvkfGlmsdwRg&oe=6A163DCC",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/615909258_1420920793159141_8931397000854655362_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=nW-OgaFNSeQQ7kNvwFshY9h&_nc_oc=AdpslXFTVM3KI8jCyBeyFqqiCgGQAeNTZJcxO_vk3B0rw1FLT1iAOld0wb0pwLJqC7GG-wqXJgrMlFS8nuqw0AQz&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=vt119-9g6nk5oA-pA4l2gg&_nc_ss=7b2a8&oh=00_Af6rfN-N6cMxpF-uSLOoSx4voxHNU0oh2ImGY-rIV1wqyA&oe=6A166C3F",
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/616147246_1420920829825804_2250554935949039284_n.jpg?_nc_cat=111&ccb=1-7&_nc_sid=833d8c&_nc_ohc=TXhO6c_-7HUQ7kNvwHec6F_&_nc_oc=Adrs2tQaYph6aS8nBaqc3GgHg_xVxpLqp9kGKYGXoHB2yaoCOoS_MI98Ekc0kETdnU05GSm-e3zDp-SPeAY0HK1b&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=4uGpI-DmIfKeJwojGDI6zA&_nc_ss=7b2a8&oh=00_Af7fCPbGC2ue4jh5-8SvJ9grymcjtxmn1tOSGq7iW4cLfg&oe=6A165A6A"
	],
      content: `● Plato warned that democracy fails when numbers outweigh knowledge.
Not every opinion carries the same weight, because not every opinion is formed through understanding. When the majority decides without reflection, wisdom gets outvoted and thinkers get pushed aside.
That wasn’t elitism. It was psychology.
● Now let’s look at ants.
Ant colonies function through pheromone trails. One ant passes and leaves a signal. Others follow. The more ants that follow a path, the stronger the signal becomes. This positive feedback helps coordination, but it has a flaw: early random paths can become locked in, even if they’re inefficient or wrong. Once reinforced, the colony keeps following the same trail.
Ants aren’t irrational. They’re optimized for speed, not truth.
● Humans run on the same logic, just with ideas instead of chemicals.
From an evolutionary perspective, following the group was adaptive. Our ancestors survived by staying inside the herd. Copying the majority reduced risk, saved energy, and avoided social punishment. This is known in evolutionary biology as conformist transmission: when individuals adopt the most common behavior simply because it is common.
Add authority bias to the mix, and obedience increases even more. When a belief is repeated by leaders, institutions, or religious figures, the brain labels it as safe, regardless of whether it’s true.
● Critical thinking, on the other hand, is rare because it is costly. It is slow, effortful, and socially risky. Most environments reward conformity, not reflection. So the system selects for compliance, not depth.
● this is where it drives our societies.
We end up with people defending ideas they privately doubt, abandoning values they once held, and following rulers or religious personas simply because the signal is strong. Beliefs become reinforced by repetition, not by evidence. Popularity replaces understanding.
At that point, society stops thinking and starts echoing.
● Ants follow chemical trails because they have no alternative.
Humans follow mental trails because it feels safer.
The difference is that humans can stop, question, and choose.
If an idea collapses under questioning, it was never strong, It was just popular.`
    },

	{
      title: "",
      date: "2025-12-19",
      photos: [
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/600348358_1399334181984469_474760281138986600_n.jpg?_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=xc4L5jxx1F4Q7kNvwFh_hqR&_nc_oc=AdrKcGnhB3QHDjphB7xpR_uOmAm1n_6hN_0fJEfN__oz_rjcN28mfLgEGK1M-L4E1cPydtUlLslnGlh5KH3D8PkI&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=6haB-aTvTNV2c_GaasEe8w&_nc_ss=7b2a8&oh=00_Af47EEFkQmcB6M7bC55XTpZmYZuTPZ_DSHqVwP58Pt_BFA&oe=6A163DFD",
	  "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/600137147_1399334225317798_4811199198619597332_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=833d8c&_nc_ohc=ME5ckxh8iRoQ7kNvwFgbQ3N&_nc_oc=AdqjI5TUHSSQWjJyFqA4go6O0WMpcrr-sTD3VMzcrkwEWUuWw3PHNIX3VZzU3HzWl3rwJGkWsyY3CZlEm7ZiOFds&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=xjD1wZgh5276QD6sg7inSA&_nc_ss=7b2a8&oh=00_Af4_0IXWiNiZjl2ti1EJ76HZ4SFifN8BIun7VdvT8FnxRg&oe=6A166445"
	],
      content: `● What does “Semitic” actually mean?
Semitic ≠ ethnicity, Semitic ≠ race, Semitic ≠ one people.
• Semitic is a linguistic and cultural category, not a biological one.
• It refers to a family of languages that share a common linguistic ancestor (Proto-Semitic).
 * Examples of Semitic languages:
• Akkadian
• Canaanite languages (Phoenician, Hebrew)
• Aramaic & Syriac
• Arabic
• South Semitic languages (Ethiopian languages, Old South Arabian)
* Speaking a Semitic language does not mean you came from the same place or belong to the same population.
● Where did Semitic languages come from?
• The Proto-Semitic language likely developed somewhere in the Near East (Levant / northern Arabia / Mesopotamia region).
• This is a linguistic hypothesis, not evidence of a mass human migration.
• Languages can spread through:
• trade
• cultural dominance
• administration
• religion
● Canaanites: who they actually were
• Canaanites were indigenous Levantines.
• They emerged in the Levant (Palestine, Lebanon, coastal Syria) during the Bronze Age.
• They spoke Northwest Semitic languages.
• Archaeology shows local continuity, not arrival from elsewhere.
• Ancient DNA confirms genetic continuity between Canaanites and modern Levantine populations.
* so in conclusion:
• Canaanites are Semitic by language
• Canaanites are not Arabs
• Canaanites did not migrate from the Arabian Peninsula
● Common ancestor ≠ same homeland
Yes, Semitic languages share a deep common ancestor.
But, that does not mean all Semitic speaking peoples came from Arabia.
Same logic:
• Latin ≠ Romans genetically everywhere
● How this caught my attention
 I was helping students with a history question.
The question asked where Semitic people originally came from:
 The only options were
1) the Arabian Peninsula
2) Canaan.
The student had to choose one answer.
•This is where the confusion starts.
Semitic is a language category, not a people.
Canaanites are an indigenous Levantine population. Mixing the two leads to a wrong conclusion.
• Semitic languages may share a common ancestor. That does not mean all Semitic speaking peoples came from the same place.`
    },

	{
      title: "",
      date: "2025-11-02",
      photos: [
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/573862177_1360274895890398_6122826191726855922_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=833d8c&_nc_ohc=qluY2umZMBAQ7kNvwEYVF3X&_nc_oc=AdqV0r-rOZWNu-52xF4OaoVGHpaBA1Yf1UayNePT-81HcbHdtYy53NpS1rPKyHcUWs6y59QA9dsQb8DlxTDgpxdq&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=LT871G1u7yF4e25zv1CyqA&_nc_ss=7b2a8&oh=00_Af4RDfEDI2FJsRGqAT14bWI-ou-TeK2TkVBKqAig-2AubA&oe=6A165E77",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/574262290_1360274935890394_1385632938818856342_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=WlWJ5oRakqAQ7kNvwGnkndm&_nc_oc=Ado3qfgSzXw4tWUGmfAVA1HoRBmzLe7GKotTJeTM7qNmUxNoT3nuGoZSwECBMEqlUMFghr7UE7W4tf6KEWOVdg-i&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=7Jhny69JbLF4Q0waN-OzNQ&_nc_ss=7b2a8&oh=00_Af7NrdAn3ZtgvDKHutUhWPJGYm9SmNslVTZXZVr6sCmqJA&oe=6A166D0E"
	],
      content: `● Your body is made of trillions of cells.
Each one doing its job breathing, repairing, dividing without you telling it to.
They don’t know “you” exist, yet they make you.
● Life began like that: simple organisms reacting to survival.
No identity. No purpose. No “self.”
As life evolved, it needed a control center to coordinate behavior.
So the brain formed its first layer "the survival brain".
Instinct. Emotion. Territory. Fear. Desire.
● Much later, the conscious mind appeared.
Not to be deep or wise but to make better choices in complex environments.
● So now we are two systems in one body:
• The Subconscious: ancient, fast, emotional, animal.
• The Conscious Mind: reflective, slow, strategic, aware.
● the “self” we identify as is the tension point between them.
This is why humans contradict themselves.
We are biologically layered, not logically unified.
● So Why Humans Don’t All Behave the Same?
The dominance between these two systems isn’t equal in everyone.
In some people, the conscious mind is stronger they can pause, observe themselves, question impulses, and act with intention.
In others, the subconscious is stronger
they react before thinking, driven by emotion, fear, jealousy, competition, and instinct.
They act first and explain later.
This has nothing to do with intelligence.
It’s about which system is driving the behavior.
Some are humans managing the animal inside them.
Others are the animal wearing the costume of a human.
● Universe 25: When Survival Ends, Instinct Breaks
There was an experiment where rats were given: food, shelter, safety, comfort... everything.
Their society still collapsed.
Because when survival has no purpose,
instinct turns inward.
• Conflict appears from nothing
• Identity dissolves
• Roles break
• Meaning disappears
• Reproduction stops
The species collapses from comfort, not danger.
Humans do the same.
When life becomes easy, we manufacture new battles: drama, ego wars, emotional chaos, self destruction.
Not because we want pain but because we need something to fight for to feel alive.
We are a species built for struggle.
Remove the struggle, and we struggle with ourselves.
● Not everyone evolves. Some just age.`
    },

	{
      title: "",
      date: "2025-09-26",
      photos: [
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/555439611_1311099910807897_272959424517532980_n.jpg?_nc_cat=108&ccb=1-7&_nc_sid=833d8c&_nc_ohc=ZmdKjO_4HIQQ7kNvwGVNbez&_nc_oc=AdpeCjzdPvoasVxc6frBPEW8WB0S8s-IPx47ZyW_KKJ5q_wP8QVMCq3g6IXyINluA5yPD5GTZAF3EFMJgt_49BmO&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=9zPgAjBOZsEGkRM_nGC4mw&_nc_ss=7b2a8&oh=00_Af6q6BChAgXzN04ftPgwDqh48bh8lNb9-Cr_aclmkHBwqg&oe=6A167353",
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/555566637_1311099950807893_5170108580971065873_n.jpg?_nc_cat=106&ccb=1-7&_nc_sid=833d8c&_nc_ohc=ljGcgLHfAicQ7kNvwGmYI_4&_nc_oc=AdoJKBoljHMmNc-8O9B3TrXQkVw8-Hqp9KgJZ5PxSF947NPTeYWRlh3PFTX-8tDgXykYvglHdm-w4wXiyZQ5_UWX&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=y8Mzjmg_gaSBreBHygcyYQ&_nc_ss=7b2a8&oh=00_Af5PsWzabemYOVjGT4swsnx-vD74NRfKyS19Xw_mIZ3AxQ&oe=6A1655E7",
	  "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/552939238_1311099987474556_7617868674152798965_n.jpg?_nc_cat=100&ccb=1-7&_nc_sid=833d8c&_nc_ohc=YgHCyXAOwvoQ7kNvwGN6hVB&_nc_oc=AdrCxZDcfFUpLAbzs-sSmtb6Cj5-QL2XMtotPIijbCWV-hDSBNaaY3uehcbcExwtfIA49M_0JHROycxWgzg-Jh9a&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=Gar8E7j8DbMUt2xdTBZfKw&_nc_ss=7b2a8&oh=00_Af7qThH9ltsnVvHFjp1A1iG8EAR11BeJBS6N61FkN5AWQA&oe=6A164494",
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/555529056_1311100020807886_6265004250844055942_n.jpg?_nc_cat=111&ccb=1-7&_nc_sid=833d8c&_nc_ohc=6Cuch4m15ygQ7kNvwGMsTGB&_nc_oc=AdpFt_lPuYmlnK5x3klVM_M5yx5j-lHxmjbvSYelCDCKEM2dtoyyDgBM3Cvp2sJ6808brWhsNh-qtZV6tvR-ya1R&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=b0FqnkvhbLC1BREHQmtjLQ&_nc_ss=7b2a8&oh=00_Af5uzhht9Agsf8U8DxgBOIr6K_osVmE8fZTElrEvTQ6BhA&oe=6A16435F",
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/554573407_1311100067474548_6831300859634660458_n.jpg?_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=hzh5Jo-qO3MQ7kNvwGDu-Ir&_nc_oc=AdrIIl12LrYDSZndjvPfDqotsbWyTEnmvTqsf7pBjNQ7Mx1BtnhWwjn9fKUqTMKNFW2nsQj-FvTM6ex12ycIumhp&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=t-IrNU8rVh-j2K3CsBYnIw&_nc_ss=7b2a8&oh=00_Af5nOEjwyA4UBN2HarGEuPUPnjv7zbESiAqzXvbGfrlSSQ&oe=6A166395"
	],
      content: `Fountain of Youth is it a myth or near future biology?
For centuries we’ve dreamed of “undoing” aging. Today, scientists chase it in two different ways, and both just got real data.
1) Why aging is a problem:
As cells divide they accumulate DNA damage, telomeres shorten, mitochondria falter, and many cells enter senescence a “zombie” state that won’t divide or die but leaks inflammatory signals (SASP) that slowly wreck tissues and raise disease risk. Aging is basically the rising burden of these dysfunctional cells plus lost repair capacity.
2) SRCs the “rebuild & rejuvenate” approach:
Chinese researchers engineered senescence-resistant mesenchymal progenitor cells (SRCs) (via longevity pathway tweaks, including FOXO3 activation). In aged macaques, 44 weeks (equivalent to humans in their 60s–70s)  of IV SRCs improved cognition, bone/vascular health, fertility markers, reduced fibrosis, and shifted gene expression in >50% of tissues toward a younger profile likely through exosomes that dampen inflammation, stabilize genomes, and boost mitochondrial function. No tumors were seen during the study window.
3) FOXO4-DRI the “take out the trash” approach:
In senescent cells, FOXO4 binds p53 and prevents the death program which is the main reason why "zombie" cells exist. The peptide FOXO4-DRI disrupts this interaction so p53 can trigger apoptosis—selectively killing senescent (“zombie”) cells in animal models. Tissues then repopulate from healthy cells, improving function.
4) How they differ its very simple:
•FOXO4-DRI = senolytic: clears toxic old cells (garbage removal).
•SRCs = pro-regenerative: add stress-resistant stem cells that secrete rejuvenating exosomes and help tissues recover (fresh supplies + better signals).
Together (in theory): first clear, then rebuild.
5) “It worked in monkeys, so… humans?”
Monkeys are close to us physiologically and genetically, so primate success is a stronger signal than mouse data. But dosing, durability, long-term safety (cancer/immune effects), manufacturing, and regulation remain open questions promising, not proven.
6) Consequences to think about (medical + ethical):
•Medical:
off target effects, tumor risk, immune rejection, uneven organ responses, and unknown long-term outcomes.
•Ethical & social:
who gets access, lifespan inequality, pension/health-system strain, effects on fertility and population.`
    },

	{
      title: "",
      date: "2025-6-27",
      photos: [
        "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/514359071_1238185484766007_590265629250071977_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=833d8c&_nc_ohc=2f0F_ADEQ5UQ7kNvwEk70pf&_nc_oc=AdrK9ZrNOymjhcDVnd-SswqYUukfJOxvut90vzBqVzJhR8Dh1X0Mz4kOQO1H2VmmEvbA64A4IQ8xw5j6GeKX66Xz&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=pPSCYDL1CqbouCTSIA0qqQ&_nc_ss=7b2a8&oh=00_Af4tZTdYHDutx7PUrsLrPM7YJsidkGcblw6YTWYAfEWAtg&oe=6A164CD4"
      ],
      content: `Ever catch yourself at 3 a.m. wondering why any of this matters? Same.
I dove head-first into seven radically different philosophies, hoping one of them would hand me a map.
Instead, they gave me mirrors.
Here’s each mirror — and the thinker who polished it:
----------------------------
1. Nihilism – “Nothing has meaning. Life is a cosmic joke.”
● Emil Cioran (Romanian philosopher of despair):
> “It is not worth the bother of killing yourself, since you always kill yourself too late.”
He fully embraced absolute meaninglessness, bitterness, and cosmic indifference — and made poetry out of it.
Also: Leo Shestov, Jacques Rigaut, and many modern post-structuralists.
◇ Nietzsche talked about nihilism but was not a supporter. He wanted to overcome it.
2. Existentialism – “Life has no preset meaning. Create your own.”
● Jean-Paul Sartre:
> “Man is condemned to be free.”
● Simone de Beauvoir:
“Change your life today. Don’t gamble on the future, act now, without delay.”
● Martin Heidegger:
“Being-toward-death” — our mortality is what gives life urgency.
Existentialists fully embraced freedom, choice, and personal responsibility in a meaningless world.
3. Absurdism – “Life is meaningless, but we’re too human to accept that.”
● Albert Camus (King of Absurdism):
> “There is only one really serious philosophical question, and that is suicide.”
“The struggle itself towards the heights is enough to fill a man’s heart.”
He believed in rebelling against the absurd, not giving in to despair.
4. Determinism – “You’re not free. Everything is caused.”
● Baruch Spinoza:
> “In the mind there is no absolute or free will.”
● Pierre-Simon Laplace (mathematician/philosopher):
“If someone (a demon) knew all the variables in the universe, they could predict everything.”
They believed free will is an illusion — we are part of a vast, causal chain.
5. Stoicism – “Control yourself, not the world.”
● Epictetus:
> “It’s not what happens to you, but how you react to it that matters.”
● Marcus Aurelius:
“You have power over your mind — not outside events.”
● Seneca:
“We suffer more in imagination than in reality.”
True believers in mastering the self through reason, detachment, and acceptance of fate.
6. Humanism – “Humans can be good and find purpose — no gods required.”
● Bertrand Russell:
> “I believe that when I die I shall rot, and nothing of my ego will survive... I do not fear death.”
Also: Carl Sagan, Richard Dawkins, and Erasmus.
Humanists believe in reason, ethics, and humanity as enough to live a good life.
7. Postmodernism – “There is no one truth. Everything’s a construct.”
● Michel Foucault:
> “Power is everywhere... because it comes from everywhere.”
● Jacques Derrida:
“There is nothing outside the text.”
● Jean Baudrillard:
“We live in a world more real than real: hyperreality.”
They believed that truth, identity, and reality itself are fragmented and shaped by culture and language.
---------------------------
After sitting with all these ideas, I realized I’m not just one thing.
I carry the existential fire of Sartre — refusing to be defined by anyone but myself.
I walk with Camus’ absurd defiance, laughing through the chaos even when it hurts.
And I wear the stoic calm of Aurelius like armor — not because life is easy, but because I choose peace over panic.
Maybe you’ll find yourself in one of them. Maybe in all. Or maybe in none.
The truth is — meaning isn’t waiting for you to find it.
You’re the one who has to build it.`
    },

	{
      title: "",
      date: "2025-06-13",
      photos: [
        "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/506060243_1227263692524853_5722893377676047953_n.jpg?_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=1JWnkOmAyxcQ7kNvwHyrV8L&_nc_oc=AdoXM6lbEIwiiElNmemPdUGcgT0WNO6GZsE2uc_q73IUAj19qOJOD8oAF-nlsR_jYxDNPhMaVTHozbOtSERk7EE6&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=Iy0CSVoG3koOxEXavwY7Uw&_nc_ss=7b2a8&oh=00_Af7CEkWIqB7Vv92CK3R7iuFAsNZfWFSQ6ThB9JXR9YiPqA&oe=6A163EB1"
      ],
      content: `The Ape Inside the Suit
We evolved brains that can split atoms, program AI, and map galaxies...
But one emotional trigger fear, rage, jealousy, tribal pride   and we drop the mask.
We’re not so different from animals,
We’re just well dressed primates pretending we’re in control.
—
Territorial Instinct → “This is my land, my religion, my people. Get out.”
Wars begin with flags, not facts.
Tribalism & Groupthink → “You’re either with us, or against us.”
We choose belonging over truth. Echo chambers over understanding.
Alpha Competition → “Respect me… or die.”
We still follow leaders who scream, not those who think. Politics becomes a jungle.
—
Evolution gave us the neocortex logic, language, reasoning.
But the limbic system: emotion, fear, desire.
still calls the shots when things get tense.
We’re not rational creatures.
We’re emotional animals with just enough intelligence to justify our instincts.
—
We build rockets, then bomb each other.
We pray to gods, then kill in their name.
We cry for peace, then vote for war.
We’re just apes in suits.
With Wi-Fi. And nuclear weapons.
—
Civilization is a thin layer.
Instinct is the default OS.
And when it crashes, the beast takes over.`
    },

	{
      title: "",
      date: "2025-01-06",
      photos: [
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/484932147_1160435939207629_6376349411549089143_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=833d8c&_nc_ohc=nWwf8k4worUQ7kNvwEfPpYU&_nc_oc=AdojIYQLihDCcR5KQWTsz2s-8GrKF2puqLm_SkCFqGi7_y-RvMw_kuH-IBEBfY8JR-3tlnqyoGGkelyBlSSfpqP7&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=eDqYaAmz5dd7pPcaraQFtQ&_nc_ss=7b2a8&oh=00_Af4N4Rpih-qoAvT35kbp-pzWsF2URD1NdQ_cmGqTN8YzoQ&oe=6A1649AF",
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/484831754_1160435935874296_8100494868123280237_n.jpg?_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=IO71rQoxrIYQ7kNvwF0cV_J&_nc_oc=AdrhVtWARMMBO9iANo6q3oAp6TrFIrk8P6ueSbydNlV9AhL08Jg_i8YD0bR8xC7qR9Hj_iPvDlvxoS8zTCiiQYcv&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=-Cawk7cbV4jSHgfRrEyi_Q&_nc_ss=7b2a8&oh=00_Af5pr-YFDsjoctT035Z7DhsRHUcrDRuA9otelravUpX2ZQ&oe=6A165137",
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/417835460_875072511077308_3051845585328789480_n.jpg?_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=xk7zfCvOZ-IQ7kNvwGxkPJ3&_nc_oc=AdqHo0ar3jf9RAkFzIJrmiykqCNDzO0cm537SkQua1GvvIElPC1X2AjMHKx612vI9vqPJoAgg0kjSqN_OsUByrTf&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=ixB60eLjHTvolE9Su_E0hA&_nc_ss=7b2a8&oh=00_Af4qySTUz9MkMBk2zlrKWnJXMfgcZXjlN6LO2LYuxcsgvg&oe=6A165669",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/485180631_1160435962540960_114537380261445991_n.jpg?_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=m4W8ORo_l7EQ7kNvwGrQQnB&_nc_oc=AdqdgeS8AmmjO64_4FNZGbtww2JFJk2Kw3lOhHZZ_HdC4zoW22fEmVHke4D2QpAHurphR8Z7iNEyFMuoTVMKh4ao&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=m3FAvq4kmxF3jyDzExILxQ&_nc_ss=7b2a8&oh=00_Af5_QQFufntstrhhjnfgboDo5mI7rYChG_55V_4dj_hNpA&oe=6A164457"
	],
      content: `*Body dysmorphia? What's that?
It's a mental health condition where a person spends a lot of time worrying about flaws in their appearance, These flaws are often unnoticeable to others.
You can look good and get compliments and still think that they are just fawning,
Lot's of athletes actually suffer from body dysmorphia in fact distorted body image in the athletic population ranges from 12% to 57%.
*What causes body dysmorphia?
social media, peer influences, family influences basically the environment of constant improvement and competition against peers all can have an effect on how we view our bodies and how we treat our bodies.
*The body positivity movement (the rise of morbidly obese people) 🌚:
At first the body positivity movement started with good intentions, for a good cause, it was created to support people and encourage them to love themselves despite their imperfections, ( by imperfections mean things they were born with they can't control it like eczema for example)
But as always some idiots used it as an excuse for their bad health habits these idiots made the thing called "fat acceptance"
They started using the term body dysmorphia which is a serious mental health condition as an excuse for their obesity, morbidly obese people saying they were body dysmorphic and thought their body is not perfect but they got over it and accept themselves the way they are healthy and beautiful and forcing everyone to believe that forcing brands to hire morbidly obese models, anyone who refuses to believe their bullshit will be called "Fat Phobic", "Fat Shaming"
they ignore science they ignore reality even lot's of fat acceptance influencers themselves lost their lives because of their weight "love yourself till you k*ill yourself"
*My struggle with body dysmorphia myself:
I was underweight my whole teenage years and I always saw myself fat I need to lose more
At some point in my life when I was 20 years old I lost lot's of weight, I went from 48 to 40 kg in less than a month my bones were showing my mom and my best friend Alaa helped me through it I gained weight and became fit but still I wasn't pleased with how my body looks "I need to lose belly fat"
"I'm nothing like these influencers" though I got lots of compliments I ignored them all and let my demons get to me.
After years of struggling with my mental health I decided to work hard to stay healthy with the support of my family I accepted the fact that social media is fake, of course I still have these thoughts that I'm not perfect my demons never sleep but I know for a fact I'm healthy and that's all what matters.`
    },

	{
      title: "",
      date: "2022-10-06",
      photos: [
	  "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/477447759_1135307848387105_6728461240823175480_n.jpg?_nc_cat=100&ccb=1-7&_nc_sid=833d8c&_nc_ohc=vvs__WijGEoQ7kNvwGiB6Kl&_nc_oc=Ado85zzW4swvqzgKUhql9cfv_fKW_9nykk6MQR2wyYgPqQaOYxnmschmcHABDnLeLkcEMkCQncmGUTqxQe9PODdH&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=11QK47uiX-d973sa8GjcWg&_nc_ss=7b2a8&oh=00_Af6od_7bictTKMlPfvqiunk0-OKzMexcCGjkHx0BBmi-JQ&oe=6A165391",
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/310998672_593143322603563_5488777267503222186_n.jpg?_nc_cat=110&ccb=1-7&_nc_sid=833d8c&_nc_ohc=ADJcuzz1_EQQ7kNvwEnfbLV&_nc_oc=AdrZM_Rl-56jJbscEd6fdTY1r9io-IOM9CVWh6I49IICFF6ho9_RIH0LANkp_3xsrGSUmFujcqhp5PpjBPz_CxgK&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=akkUhYgw0O7HqhlcOplPzA&_nc_ss=7b2a8&oh=00_Af6FH0B50I0VD_RsSVPB4Ski5ShuJgSPg4ygtpFSkD9UXg&oe=6A166B45",
	  "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/476876016_1135307851720438_4185637641188144431_n.jpg?_nc_cat=104&ccb=1-7&_nc_sid=833d8c&_nc_ohc=E7dN-58XAZ0Q7kNvwG-UgRv&_nc_oc=Adqw6hmGmb19U1-OeJS_k0ZxBtVTdE1hY0uf-7GssZfzoxNKvfhf3GB2JB9VppuAQ94eFcUIoPfRQSpbvfQCzFvv&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=NcIwsR8pJ4yny3MZvLY6Fw&_nc_ss=7b2a8&oh=00_Af78nXDDWpXcgdgCI7puU5udsW94enUq9CwVqi0r7Bk74g&oe=6A166C94",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/477055718_1135308035053753_8017603341964063427_n.jpg?_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=xjRgQ0LrEYkQ7kNvwFZeovK&_nc_oc=AdqKqoyCdTbxaMOYAxD03tkOwoAUlZ5ArLcEaFvXNIQyx0WnGqEiidfCQFJtgZ7oAG0CpqWj4ONxXfrL7whiXhRc&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=rToAHFm-Eg18kg2g_--hUA&_nc_ss=7b2a8&oh=00_Af7LEieewVQ-6zSXdVld4imriw-IyivxBDIzS7aT5tNhCA&oe=6A1669FD",
	  "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/310460957_593143415936887_1152173064666275057_n.jpg?_nc_cat=100&ccb=1-7&_nc_sid=833d8c&_nc_ohc=hN_TmUoB1ngQ7kNvwESrSCe&_nc_oc=AdrtF4vUME8MDYDJoZnqHgH46quk4EyhVfIVRo5wuQcxScCmzJjj6mUxq8mChoyA3F97i5AMCPGQhPoIYzPIh2o0&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=VTWHAHKmOoybCSIOirmNAA&_nc_ss=7b2a8&oh=00_Af5BxCoTHMSms88huJTEAyhhk2njLIztFz5C8yGY1QiAHg&oe=6A165DF1"
	],
      content: `الطفرات الجينية
* شرح إضافي اسفل الصور*
اي تغير فالقواعد النيتروجينية يسمى طفرة ممكن تصير بسبب:
1) Insertion إضافة قواعد نيتروجينة
2) Deletion  مسح قواعد نيتروجينة
3) Duplicate نسخ قواعد نيتروجينية
4) Inversion تبديل قواعد نيتروجينية
ونتيجة لهاي التغيرات بنتج عنا طفرات وفي انواع لهاي
الطفرات:
1) Silent-صامتة
 هي طفرات بتصير فالDNA ملهاش اي تأثير ملحوظ على الصفات الظاهرة للكائن الحي بتخربش الوظيفة او المعنى للمقطع.
2) Nonsense اللامنطقية
الطفرة غير المنطقية او طفرة التوقف هي تغيير في الDNA بتسسبب فإنهاء البروتين أو إنهاء ترجمته فوقت أبكر من ما هو متوقع بمعنى اخر بلغي وظيفة المقطع بعدش اله فايده ملهش معنى مثال على مرض نتيجة لهاي الطفرة هو التليف الكيسي.
3) missense مغلوطة
تغيير جيني بصير فيه استبدال مقطع اساسي واحد فبتغير الشفرة الوراثية بطريقة بتنتج حمض أميني بختلف عن الأحماض الأمينية يلي كان ينتجها قبل او بعطي ترجمة غير عن الترجمة الاصليه بمعنى اخر بغير وظيفة المقطع او البروتين عشان هيك بسموها مغلوطه بتعطينا ترجمة خاطئة من شو بدنا زي مثلًا مرض الانيميا المنجلية يلي بسبب طفرة بتغير شكل كريات الدم الحمراء بصيروا يشبهوا المنجل وهذا الاشي بمكنش هاي الخلايا من أداء وظيفتها بشكل سليم.`
    },

	{
      title: "",
      date: "2022-08-03",
      photos: [
	   "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/297392587_546928113891751_2131235391485916053_n.jpg?_nc_cat=100&ccb=1-7&_nc_sid=833d8c&_nc_ohc=NPa5tAsBmW4Q7kNvwHiIVuM&_nc_oc=AdolyDH0DKGgSKoBm9baaCVLpDi0UhMbKdL6hshh28ZKF1LUsQiqQC4ZWJj7TzmOYWrj9cErZlS-sQZcHWOIedTS&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=8djXysRKIWjvtt4mZr_G5Q&_nc_ss=7b2a8&oh=00_Af5QtWEIvfRVJmyK0WO1c0R4hdvjF133RkscYdfMVcWWgQ&oe=6A166C35",
		"https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/videos/breanS.mp4",
	 "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/477020919_1134612485123308_5530788743764183590_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=Wwik8pRzer0Q7kNvwExUid-&_nc_oc=AdoPozJon51Sq5R1IJRUbviRqRlt0Ojxus1LLYL2aDPtjo4c0E06bFiQ3wKGu2DqGDtYDXnQTrnP1mRltfacGuha&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=AE3qqrhKMJ3Whp1Ur3G8tg&_nc_ss=7b2a8&oh=00_Af4b18SleR_D3Gxh6W9FdqfglN2P-hXO25hL0YoBu-yxyA&oe=6A167386",
	  "https://scontent.ftlv20-2.fna.fbcdn.net/v/t39.30808-6/297378563_546928207225075_4775513827203677201_n.jpg?_nc_cat=104&ccb=1-7&_nc_sid=833d8c&_nc_ohc=EXdFM_EKbLEQ7kNvwGfeTgY&_nc_oc=AdoTQf8WjL0BKlWb8UfNouhfc1oH7aFVPqpkiR3HRfAUhz6Rv5LVSld5vg7rrXtRObz18xEL8UCATYckdOZXg5Zx&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=S9uEZ7ypQcjFCtoxbFfyIQ&_nc_ss=7b2a8&oh=00_Af6_SErRYq-matNrYcgxWYuPDOZocjAbQJxexOc5VaIf9g&oe=6A1659DB"
	],
      content: `* كثير منسمع عن حركات ضد التطعيمات او بحكوا انه التطعيم هبل وفي ناس طعمت وانصابت بالمرض ونظريات مؤامره زي أنه التطعيم بغسل ادمغة الشباب وبحولهن لفاسقين او انه التطعيم بحتوي على شريحه للتحكم بالناس وسيطرة الماسونية على العالم او انه التطعيم بسبب التوحد او التطعيم بعمل سكتات قلبية.
* بس لما نسال هاي الناس شو يعني تطعيم شو بكون جوابهن؟
الله اعلم شو بحطوا فيه، مي وملح، فيروس ايدز، سم....الخ
* هل بعرفوا شو عملت التطعيمات للبشرية؟
اكيد لا، التطعيمات قضت على واحد من اكثر الامراض الفتاكه يلي قتل كثير ناس بالعالم يلي اليوم احنا منشوفه مرض تافه واللي هو الجدري (smallpox)،  قتل أكثر من 300 مليون شخص بس حملة التطعيم الضخمة وضعت حد للمرض فسنة 1977 وهيك هو بكون اول مرض تم القضاء عليه.
* كيف اكتشفوا التطعيمات طيب؟
فآخر القرن الثامن عشر، إدوارد جينر عمل دراسة على الآنسة ساره نيلمس يلي كانت تشتغل حلابة بقر بعد ما أُصيبت بالجدري(smallpox) ولاقوا انها كانت محصنه ضدّ الجدري (smallpox) لأنها انصابت بجدري البقر (cowpox) قبل ما تنصاب بالجدري (smallpox). فإستنتج جينر أنه أخذ مواد من جلد المصابة وحقنها بشخص آخر لإصابته بنفس المرض راح يعمل مناعة مستقبلية ضد مرض الجدري(smallpox) لأنه هذا المرض هو مشابه بس أقل خطورة.
* كيف بشتغل التطعيم؟
التطعيمات بتحتوي على أجزاء ضعيفة أو مش فعالة من مسبب مرض معين ولما تفوت على الجسم بصير في استجابة مناعية.
بتحتوي التطعيمات الأحدث على الشيفرة الوراثية تاعة مسبب المرض(DNA/RNA) بدل مسبب المرض نفسه.
هاي التطعيمات اللي فيها نسخ ضعيفة من مسبب المرض مش راح تخلي الانسان يمرض بالمرض نفسه بس راح تحفز جهاز المناعه انه يشتغل ويكون خلايا ذاكرة عشان لما يدخل مسبب المرض الحقيقي يكون عنا رد مناعي جاهز للدفاع عن الجسم وبكنش تاثير مسبب المرض كبير عالجسم.
*طبعًا الأجسام تختلف ونجاعة التطعيم بتختلف من شخص لآخر بس مبتضرش وبسببش التوحد ☻️.`
    },

	{
      title: "",
      date: "2022-07-25",
      photos: [
        "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/476642696_1134527321798491_8857115319852606430_n.jpg?_nc_cat=108&ccb=1-7&_nc_sid=833d8c&_nc_ohc=vcwa1Em8KH8Q7kNvwHKh34F&_nc_oc=AdqBxrwH_OWv9DzUIXrpDzz13PA8rbge82MvvVcp2lTrqrhVhfx408wtAq8UMaGruOw8AZJgOv_0c4-_IDXefdTJ&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=J-WyPgOtUbdk41TW59tY2A&_nc_ss=7b2a8&oh=00_Af6D4_E0_53Z5pVzyu5m8okcMd3rULF53W3qQdU0L3QjIw&oe=6A164EDF"
      ],
      content: `كثير منسمع جملة تكنش كتلة هرمونات واستعمال هاي الجملة كإهانة خاصة للنساء، وكأنه الهرمونات مش اشي مهم او مفيد، مجرد مشاعر وبس.
ولكن الحقيقة غير هيك.......
الهرمونات جزء مهم لاتمام عمليات الجسم هي بتنظم كثير اشيا بالجسم زي النمو، التكاثر، عمليات الأيض، نسبة السكر فالدم، الضغط والعطش....
ببساطة بخلوا الجسم يعرف شو لازم يعمل عشان يشتغل شغله بسلاسه ويحافظ على اتزانه.
*شوية أمثلة:
1) الدوبامين-Dopamine:
هو هرمون وبشتغل كمان كناقل عصبي بتم انتاجه فدماغك، وهو يعتبر "مركز المكافأة" واله دور كبير بالعديد من الوظائف فالجسم زي:
الحركة، الذاكرة، المكافأة والتحفيز، السلوك والإدراك، الانتباه، النوم واليقظة، المزاج، التعلم.
2) السيروتونين-Serotonin:
بلعب دور فتنظيم المزاج والسعادة والقلق.
في علاقة قوية بين المستويات المنخفضة من السيروتونين والإكتئاب، كل ما كان مستويات السيراتونين منخفضه بتزيد نسبة تعرض الشخص للإكتئاب.
3) الجلوكاجون-Glucagon:
هو هرمون بصنعه البنكرياس وهو بساعد فتنظيم مستويات الجلوكوز (السكر) في الدم.
بزيد الجلوكاجون من مستوى السكر في الدم وبمنعه من الانخفاض لمستوى كبير عن طريق تحليل السكر المعقد جيلكوجين المُخزن بالجسم لجلوكوز.
* التستوستيرون-Testosterone:
اله كمان اسم هرمون الذكورة بس هو موجود عند كلا الجنسين بنسب مختلفه عند الذكور أعلى من الاناث لانه بنية الجسم والمتطلبات تختلف، لانه هرمون التستوستيرون بشتغل على تنظيم كتلة العظام ، توزيع الدهون بشكل معين ، كتلة العضلات وقوتها ، وإنتاج خلايا الدم الحمراء والحيوانات المنوية.
بالاخر فش حاجه نزعل لما حدا يقلنا اننا كتلة هرمونات لانه هاي جزء لا يتجزأ من تكوين الإنسان  بدونهن فش عنده اتزان.`
    },

	{
      title: "",
      date: "2022-02-28",
      photos: [
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/475272341_1122787296305827_4796165902145794240_n.jpg?_nc_cat=106&ccb=1-7&_nc_sid=833d8c&_nc_ohc=kdd3KWJGzB8Q7kNvwFGSl-T&_nc_oc=AdoXUUjIYxOBr-dfJCllVli5k7W4GhBXoZuudkaTcdCyE9z7o8nk2kA_M7lFDbn-vcn-UwbkvlLp51FXJkr8jJ2q&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=RTQP4XjsRPNj3W129muu5w&_nc_ss=7b2a8&oh=00_Af7DEf4Nk3eZ0hvG6l4JdNfVavTMPMo6XOBp10CTi0tOEw&oe=6A1663B8",
	  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/videos/dna.mp4",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/474934039_1122787319639158_4089126138125822311_n.jpg?_nc_cat=108&ccb=1-7&_nc_sid=833d8c&_nc_ohc=AjbSrw2SJIkQ7kNvwGIKca4&_nc_oc=AdrCucdL3a8xVqsINK_hK9WHtq0exBUpsThNL_LBGs08E8AUrACAxYo4XPKIk_U-KGv-lttUAPQBbev8Qyf2WT_7&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=2znTPD38OgdeI-qXHWRxaQ&_nc_ss=7b2a8&oh=00_Af5f2AiwNk9ZGnBvsiyESdwsBcJwjbaBgUMPzZUlWAm1HQ&oe=6A166B14"
	],
      content: ` اذا حابين تشوفوا النتائج بشكل مفصل موجودات عالانستجرام عندي
كان عندي فضول من زمان اعرف أصولي وكمان معلومات عني بالDNA خاصتي ولما سمعت انه 23ANDME بتقدر توفرلي هاي المعلومات بفحص لعاب صغير
وصلتني ال KIT واستعملتها زي بالفيديو تحت وبعثتها للمختبر تبعهن
بتاريخ 10/02 وصلتهن وبلشت مراحل الجد اللي هي:-
● Step 1:
The Visual Exam -الاختبار البصري
كل يوم بتوصل عينات لمختبر 23andme الموجود بأمريكا، بعد ما يفتحوا العلماء صناديق العينات بفحصوا العينة بصريًا (هل كمية اللعاب بتكفي؟ هل العينة ملوثة؟)
بعدها بسخنوا العينات بداخل حاضن خاص لمدة ساعتين على درجة حرارة °50 عشان يوقفوا عمل اي انزيم موجود باللعاب يلي ممكن يحلل ال DNA ويفسد العينة.
● Step 2:
DNA Extraction-استخلاص DNA
استخراج ال DNA هو عملية هدفها تنقية وعزل الDNA الموجود فعينة اللعاب بتستغرق هاي الخطوة عادة من 7-14 يوم.
بستخرجوا الDNA من خلايا الخد واللثة وخلايا الدم البيضاء يلي فعينة اللعاب، بعد ما تخلص هاي العملية بنسخوا عينة ال DNA ملايين المرات قبل ما يقطعوها لعدة قطع وينظفوها ويقيسوها.
● Step 3:
Genotyping - التنميط الجيني
بتستغرق هاي لخطوة عادةً 3-10 أيام.
بعد ما يتأكدوا العلماء انه عندهن كمية DNA كافية بستعملوا شريحة SNP مخصصة (أو microarray )  وهاي الشريحة بتمكن العلماء من انهن يقرأوا حوالي 600،000 حرف في عينة الDNA.
○طيب ليش بس 600،000 حرف بس؟
الجواب بسيط لأننا كلنا متماثلين بنسبة 99.9٪ بس مختلفين عن بعض ب 0.1٪ من الDNA
وهاي ال0.1% هي يلي بتحدد صفاتك كشخص الشكلية ومنها بقدروا يتتبعوا الأصول العائلية
كمان بقدروا يعرفوا شو الأمراض يلي ممكن تصيبك بالمستقبل (هل انت معرض للسكري لما تكبر او السمنه.....)
● Step 4:
translation- ترجمة
بعد عملية التنميط الجيني بنتج عنا data عن الشخص بشكل الوان واحرف (A,T,C,G) او منقدر نقول كود او raw data يلي صعب الإنسان العادي يفهمها فبقوم قسم من المتخصصين بترجمة هاي ال raw data لكلمات وصفات بقدر يفهمها الإنسان العادي زي مثلا لون الشعر اسود او عندك اسلاف شرق اوسطيين`
    },

	{
      title: "",
      date: "2022-01-08",
      photos: [
        "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/474624307_1121177256466831_8903086947270133423_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=aT3Eu-xik0oQ7kNvwG4PLCM&_nc_oc=AdpTa9nYgFadGmNMAXxF2AHFRJwtaJ53rdZu94JKIOKF8u6dPGHa0ShfRQSf3aSIgn-yfz76YV_10BS_3vcH07e8&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=r3Xin8GoqK79LaW9eTMtvg&_nc_ss=7b2a8&oh=00_Af5zR7nSLGLabm3pcFfYK8QvhrBaPIYCTMzY41crWAMW_A&oe=6A165A6D"
      ],
      content: `■ Mutations and the Immune system -  الطفرات وجهاز المناعة
● Mutations definition- تعريف الطفرات:-
A mutation is a change in a DNA sequence.
 الطفره هي اي تغير بصير في معادلة ال  DNA.
○ What does the word DNA even mean?
 شو معنى كلمة DNA اصلا ?
In short DNA - Deoxyribonucleic acid is a molecule composed of two chains that coil around each other and carrying genetic instructions for the development, functioning, growth and reproduction of all known organisms and many viruses.
* When it's a one chain the molecule then called RNA
and some viruses contain RNA instead of DNA
باختصار ال DNA- الحمض الريبي منقوص الاكسجين هو عباره عن سلسلتين ملفوفات حول بعض وبحملوا تعليمات جينية عشان التطور ،الوظائف الجسدية، النمو والتكاثر لكل الكائنات الحية المعروفه وفيروسات كثيره.
* لما يكون المركب مكون من سلسلة وحده ساعتها بصير اسمه RNA بدل DNA وبعض الفيروسات بتحتوي على RNA بدل DNA
● How mutations occur?
كيف تحدث الطفرات؟
Mutations can result from DNA copying mistakes made during cell division, exposure to ionizing radiation, exposure to chemicals called mutagens, or infection by viruses.
الطفرات ممكن تحدث بسبب خلل في عملية النسخ يلي بصير خلال عملية انقسام الخلايا، تعرض الجسم لأشعة مؤينه، تعرض الجسم لمواد كيميائية بسموها مطفره اي بتعمل طفرات والتعرض لفيروسات.
●How mutations that occure in viruses can affect the immune system effectiveness?
كيف الطفرات يلي بتصير بالفيروسات بتاثر على نجاعة جهاز المناعه؟
 As we said before the DNA carries the genetic instructions، it's like an ID card for organisms and viruses when a mutation happened it's like changing a number in the ID card the government or as we can call in this situation T cells (T immune memory cells) can't identify the virus to them it's a different organism or virus, as a result the whole process will start from zero.
زي ما قلنا قبل ال DNA بيحمل التعليمات الجينية هو بمثل بطاقة هويه للكائنات الحية والفيروسات لما بتصير طفره بصير زي لما يتغير رقم بالهوية الحكومه او بهاي الحاله خلايا T (خلايا الذاكرة T لجهاز المناعة التخصصي ) بتقدرش تتعرف على الفيروس بالنسبه الهن هذا كائن حي او فيروس جديد، وكنتيجه لهيك عملية مكافحة الفيروس بترجع من الصفر .`
    },

	{
      title: "",
      date: "2021-11-09",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t39.30808-6/470838424_1098771125374111_6137943284956419462_n.jpg?_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=b_zWiY0G3H0Q7kNvwElBeHT&_nc_oc=AdpwhbsFgfU9JetDIfOXg9abozkgsh_BG8coGzVMF6AI7KmgrWl6F7932WAUcrFyX1PD5S0FLUUebaQKeECXFmiE&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=zXDjnCgHiQj3T_EZ9QqE0g&_nc_ss=7b2a8&oh=00_Af6WIypEDms3yOsX7vYtflerrNSpE2prndc8BXVgL07vYg&oe=6A1668A8"
      ],
      content: `🥲`
    },

	{
      title: "",
      date: "2021-10-27",
      photos: [
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t39.30808-6/471193285_1098534095397814_7809563088115436758_n.jpg?_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=EseP1G4lCxMQ7kNvwF9INRq&_nc_oc=Ado0RMf8BQGGg9xKNB9DQrRl1l4J7GnHJl98Ut19pqtdFOPVlgzGLXhb2GJZQ3hW58m9WbG5xwpauDEWAL0eYz4l&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=2R4zBGv4roKk03uO5nED5w&_nc_ss=7b2a8&oh=00_Af4VcakJZOntRDUzcF0Kr6wE04yox7BD2L2vO99XBXiwbQ&oe=6A164B0A",
	  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/videos/dnav.mp4"
	],
      content: `*Junk DNA:-
In genetics, the term junk DNA refers to regions of DNA that are noncoding.
DNA contains instructions (coding) that are used to create proteins in the cell. However, the amount of DNA contained inside each cell is vast and not all of the genetic sequences present within a DNA molecule actually code for a protein.
*When we hear the term Junk we automatically think that it's useless but in the case of junk DNA the complete opposite, some examples:-
1) Role in Evolution:-
Shared sequences of apparently non-functional DNA
are a major line of evidence of common descent.
2) Role in Forensic anthropology:-
Police sometimes gather DNA as evidence for purposes of forensic identification
The current standard for forensic DNA testing relies on an analysis of the chromosomes located within the nucleus of all human cells. 'The DNA material in chromosomes is composed of "coding" and "non-coding" regions. The coding regions are known as genes and contain the information necessary for a cell to make proteins. . . . Non-protein coding regions . . . are not related directly to making proteins,  have been referred to as "junk" DNA.' The adjective "junk" may mislead the lay person, for in fact this is the DNA region used with near certainty to identify a person. `
    },

	{
      title: "",
      date: "2021-09-12",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/videos/stupid.mp4"
      ],
      content: `A wise man once said:
"Think of how stupid the average person is, and realize half of them are stupider than that.” George Carlin.
A sentence that really means a lot if u think about it.`
    },

	{
      title: "",
      date: "2021-02-01",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t1.6435-9/145744253_176460720938494_6051746198460893533_n.jpg?_nc_cat=106&ccb=1-7&_nc_sid=833d8c&_nc_ohc=hGDuPAYQs8gQ7kNvwFTjdwC&_nc_oc=Adqj9Zovz28L6Y-Q24i7J35fEC2yb7U2IJAiS6ODO8fJ9W_BhZ7PlEsR71Pc0kMB_ToFyIiTolztLdTa8IBS0Mak&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=og46KlkH_tmQzlyQAl1CiA&_nc_ss=7b2a8&oh=00_Af4qXl-IIC7uvZ72m33wt8h4TV0ZbtrQVsFbCcQkSPHsPQ&oe=6A37EE4E"
      ],
      content: `* Ionic bond- الرابط الأيوني:-
 هو الرباط يلي بينشأ بين ذرتين بختلفوا فالقدرة على كسب أو فقد الإلكترونات.
Covalent bond- الرابط الكوفلنتي:-
بحدث نتيجة تشارك ذرتين على زوج من الالكترونات واله عدة أسماء زي تشاطري,تشاركي,تساهمي`
    },

	{
      title: "",
      date: "2021-01-26",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t1.6435-9/142830433_171682904749609_1211633432766765074_n.jpg?_nc_cat=106&ccb=1-7&_nc_sid=833d8c&_nc_ohc=Tvq8mbJsKPQQ7kNvwHiuV1c&_nc_oc=AdpbpyryEMKd34JMaXN5EUZT3jvwXgMQq5evRzx3ZTfB7-SulloWaWRx0FzfVkMz7T2QW7TbyuJv20fPUfgCNNBr&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=sx16jXtT_UEEV3WfotOhgA&_nc_ss=7b2a8&oh=00_Af6G7MjGjLZkx9wrdg8W4xstGm8x4oV3p5cFaNxCdydTkw&oe=6A380BD4"
      ],
      content: `Plants and animals use many different self defense strategies to protect themselves from certain predators`
    },

	{
      title: "",
      date: "2021-01-26",
      photos: [
        "https://scontent.ftlv20-2.fna.fbcdn.net/v/t1.6435-9/142238805_171256564792243_8489103883667837926_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=833d8c&_nc_ohc=ZCrmWUIolpAQ7kNvwH6Rmul&_nc_oc=AdoXkWaHjYEpXLFoaO2b5DodMoE9gCiH_R6auPhld8wKaBjm_Wv6C_7zxADcnuQ3E9ORbim6sXXXRhqgix78ubPb&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=Qs_mkNlOpa-4pBq9Yznw_w&_nc_ss=7b2a8&oh=00_Af7Wh3a3cQ0xnpcWWEHxzcfHHpQGE5xMXMGwCnbN4g7AXQ&oe=6A381D3D"
      ],
      content: `Human centipede (Bernie Sanders version)`
    },

	{
      title: "",
      date: "2021-01-24",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t1.6435-9/141784991_169761558275077_7814077638471599806_n.jpg?_nc_cat=111&ccb=1-7&_nc_sid=833d8c&_nc_ohc=vbZNDdl90_kQ7kNvwG3e_FN&_nc_oc=Ado4ggeCgE8c2Rlzl8GQiNrKxE11XuSbGN7H7bfPK_DK9ivuV1u0uP7xO1COGWDEKnZ5pGXLK8bxTQZ2bKyVjyGF&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=YcR2wVezY6tQKVseExs12g&_nc_ss=7b2a8&oh=00_Af7yhIvX2P6155aIBC2U2v1zurl68paN2OL-41IYD0LbKA&oe=6A3808AC"
      ],
      content: ``
    },

	{
      title: "",
      date: "2021-01-20",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t1.6435-9/140211256_166739715243928_5439583804851931516_n.jpg?_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=Mo19vaPdTckQ7kNvwEO9shy&_nc_oc=Adqg_8g1pIreo1TlFhZUGKahLrHFqE3QMt1VfZLravg6J9kAO9VrkEn4EwM3uPu9UlqfmkukwnibS1Jolt_2-qw4&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=jkd0ZC3ihctIMpMWAOKgjA&_nc_ss=7b2a8&oh=00_Af5BYPOoxe77LOWQcsmQbzAwRH6MincWRR3uoBuUgLmgfg&oe=6A38075E"
      ],
      content: `And that\'s what I call a real self destruction 🥰`
    },

	{
      title: "",
      date: "2020-12-31",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/videos/table.mp4"
      ],
      content: `My last words to 2020:
AUU, AUC, ACU, please
It's a smart joke 😏
BTW happy new year 🥳`
    },

	{
      title: "",
      date: "2020-12-28",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t1.6435-9/133613722_149684780282755_127688066249037572_n.jpg?_nc_cat=107&ccb=1-7&_nc_sid=833d8c&_nc_ohc=OVn6ZGLyjzwQ7kNvwE8iwzx&_nc_oc=AdqUXKhV5pJbrBY8PH5NfVCTHZbf1ESblgiu_cjL8R5s-ORVtqy9Kmp_kXkiFbFRwnXq03QsacvwLdJZw_1jYSWK&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=ywr5IelwhriVs5P49z4gIg&_nc_ss=7b2a8&oh=00_Af7P-HLGBiJ-VEcEvdATrq-IvGOAznR1tkft8t6_LVX5Hg&oe=6A37FA27"
      ],
      content: `The Vaccine doesn\'t cause autism end of the story`
    },

	{
      title: "",
      date: "2020-12-24",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/videos/indea.mp4"
      ],
      content: `Catalyst explained:-
● Catalysis:
is the process of increasing the rate of a chemical reaction by adding a substance known as a catalyst`
    },

	{
      title: "",
      date: "2020-12-19",
      photos: [
        "https://scontent.ftlv20-2.fna.fbcdn.net/v/t1.6435-9/131902151_143593777558522_2516504572348289710_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=833d8c&_nc_ohc=ziSVRC2BUfYQ7kNvwFnlCIu&_nc_oc=AdqPBLHuGcUaTtbuAOIy7p2HjsFRlHxZdxq8zi7QvY9auEtHX02OixGK4vOwMK4OSAQ7UoiCZ4eChK7cM3GOPbEn&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=CCCZmtqanOyqbF_-FNZmVA&_nc_ss=7b2a8&oh=00_Af4Aqw14Xgul1FYPwV-A7gPQkq06s3Sbo0U0yOWnexFJXg&oe=6A381875"
      ],
      content: `● DNA or Deoxyribonucleic acid:
Is a molecule composed of two polynucleotide chains that coil around each other carrying genetic instructions for the development, functioning, growth and reproduction of all known organisms and many viruses.
● RNA or Ribonucleic acid:
Is a polynucleotide molecule essential in various biological roles in coding, decoding, regulation and expression of genes, RNA is found in nature as a single strand folded onto itself unlike the DNA.
● Proteins:
 Are large biomolecules, consisting of one or more long chains of amino acids.`
    },

	{
      title: "",
      date: "2020-12-13",
      photos: [
        "https://scontent.ftlv20-2.fna.fbcdn.net/v/t1.6435-9/131030162_140736577844242_8305601800242369727_n.jpg?_nc_cat=101&ccb=1-7&_nc_sid=833d8c&_nc_ohc=oDk7W1PJmIcQ7kNvwGQ_jXi&_nc_oc=AdqAKWrb-C87MRbLrVWgXEYU3J1hIX3_AWShUMXThtTZKcTjSKbjFHR_t13iRxJhObvGAYXDmxYbqAXbbluhN25a&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=VVi4u5hV58ptSM9wIXE9wQ&_nc_ss=7b2a8&oh=00_Af7147v2dZzezOoOKMzLzPDXzb8QJqmRIQwgyeMFU3QVmQ&oe=6A37EEEF"
      ],
      content: `My brain is about to explode because of all the stupid conspiracy theories that I\'m hearing`
    },

	{
      title: "",
      date: "2020-12-10",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t1.6435-9/130692713_139372937980606_5893018039181946124_n.jpg?_nc_cat=110&ccb=1-7&_nc_sid=833d8c&_nc_ohc=i-jfShi6BB0Q7kNvwFfc3OO&_nc_oc=AdpiPRfBskg8nSQBrwqSaIZJgPgtz4uZn7yWiGbC3AXuxaJXVurq_Ff32CvZPufOuFlUe59nGPB22dLZ9JLT-c2m&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=NesCTsFbc1cS6AVgdJULTg&_nc_ss=7b2a8&oh=00_Af73_76WyG0HVx3qw_zdlzU-JkRwyV8eJrSfsyakuKH3Bw&oe=6A38158F"
      ],
      content: `Stages of Decomposition:
Some ppl might find it disgusting but I think it\'s fascinating
All the elements in this universe go through cycles filled with chemical reactions:
Synthesis, Decomposition, Photochemical reactions and many more
And we\'re not that special we\'re just a part of many cycles`
    },

	{
      title: "",
      date: "2020-11-27",
      photos: [
        "https://scontent.ftlv20-1.fna.fbcdn.net/v/t1.6435-9/128469979_125022736082293_1600133492231396614_n.jpg?_nc_cat=110&ccb=1-7&_nc_sid=833d8c&_nc_ohc=5J2EmCBuqCIQ7kNvwE9Mr03&_nc_oc=AdqGEjCH6PvD3-LqGjA0xnfwXCKwKNBcgtRT-CGx0g5evMHNiiPEkWjdLpVM-UHB3y6I038VvWo0f8NSOuCPdJFu&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=AIAANs9dZWGjmkGsvns8pQ&_nc_ss=7b2a8&oh=00_Af5LodKSh4ULQQvwkrNBsQ13rqnfWvpevsjgW7ILKqQ6PQ&oe=6A38134D",
		"https://scontent.ftlv20-3.fna.fbcdn.net/v/t1.6435-9/128278929_125022759415624_6901646292678305043_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=mVus1iMwJDIQ7kNvwH5FYs2&_nc_oc=Adqn7P-DyV-0i4AHpkPnIX_OdeLRwNkD9G6Wo2DU3tutlC4R_JRPLe_VOrG1L0fpKrGcCCgxHEaGGBvDwG6rnzgR&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=uQQEXkvzSa3wQTtsoxKqFw&_nc_ss=7b2a8&oh=00_Af6HM_PxH1iVYWXoremuqJSugA-lyyKqQHjRmcJ4Abnqrg&oe=6A37FD9D"
      ],
      content: `Superbugs in a nutshell are antibiotic-resistant organisms`
    },

	{
      title: "",
      date: "2020-11-26",
      photos: [
        "https://scontent.ftlv20-3.fna.fbcdn.net/v/t1.6435-9/127237464_124248226159744_4382370061075001334_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=e-2nPgan1MQQ7kNvwGBM7zM&_nc_oc=Adrui5WS31vZ4fDdn6HG-JVrqE94AzbkfoL3o3b45ze4VQf-Mx7ch_QNY4Of5WfXnncDJNMiHAdqgb7FaE-tyjXb&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=Msok_7oVmhq1rfdAJ0MgHQ&_nc_ss=7b2a8&oh=00_Af62T_nK9VcWj5AzZHWrIwr0u18jA7TiC3lJLOlPiSPhFg&oe=6A37F69C",
		"https://scontent.ftlv20-2.fna.fbcdn.net/v/t1.6435-9/127502043_124248259493074_7069146893889183943_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=833d8c&_nc_ohc=wNRCtfGjo2wQ7kNvwGUypdu&_nc_oc=Adpf5PGi4ULtcMElu0Ol9Ml8oYwyGRBtf-jdF1qlTSSvMZ0FQwr8qtLy5eOuRHuWjRzuE288cfZkN67MUsjH51XN&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=RaW9dlh95MiGd0ujCmi7cw&_nc_ss=7b2a8&oh=00_Af4l0SsdPsEhLiMfJ5kroru4IQP83JxRoG8MBIczeoLoYw&oe=6A37F0C2"
      ],
      content: `A little heartwarming fact 🥰
 you\'re not alone
Demodex is a genus of tiny mites that live in or near hair follicles of mammals.
around 65 species of Demodex are known,
2 species live on humans: Demodex folliculorum and Demodex brevis,
both frequently referred to as eyelash mites.`
    },

	{
      title: "",
      date: "2020-11-26",
      photos: [
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t1.6435-9/127456608_122773586307208_3471209280432998872_n.jpg?_nc_cat=110&ccb=1-7&_nc_sid=833d8c&_nc_ohc=KDaKpOAVuH8Q7kNvwFN7mk7&_nc_oc=AdreQI-Qac-pDxIqG0lTsIs-V2Ho-s3ZxU96piST6M21C1UhiTrSVK5j6NTceBeiuC0X-NGDzwogiSz5ULffEhPi&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=DKgTmf-wwMOztj299ucauw&_nc_ss=7b2a8&oh=00_Af4TqmTZfiYAL_2NW1hMjkyIwhAgDvDxivbyWzhEMb--Gg&oe=6A37FC6C",
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t1.6435-9/127623926_122773612973872_2391481911300584786_n.jpg?_nc_cat=111&ccb=1-7&_nc_sid=833d8c&_nc_ohc=sgLClOO8QhcQ7kNvwFV_uqm&_nc_oc=AdolXQvrNWsV0BG84TQcaVf095eQx7GL0D_-TfjTOj8-kJO0AuwbCW9FGQtYOHYEAu8iQjnKCVjgH6fKYe4Y-Ars&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=OdBzyWMz0m7zRb4xyWZzzA&_nc_ss=7b2a8&oh=00_Af74dv2wibUBCkhkUWOAAQCbbROB3vEWcx17eTxE8AgGBA&oe=6A3801DB",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t1.6435-9/127583907_122773639640536_7352429209136990899_n.jpg?_nc_cat=103&ccb=1-7&_nc_sid=833d8c&_nc_ohc=4xmguwBvlx0Q7kNvwHKYy4p&_nc_oc=AdoxoXQYKiJ5I4jGO-RnFabSaVrH6SiiW9r6MI7qIUUFLSKUOmSEn2LHui5VY3TzumiRdcdq-kGRnn_DhG66fIxW&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=BDadfigou2cngD5y6mKq_Q&_nc_ss=7b2a8&oh=00_Af49SkaGsmsuXJUqQ3E7J2cNJ1mV52I00fAioZad-lJOtQ&oe=6A38105F",
	  "https://scontent.ftlv20-2.fna.fbcdn.net/v/t1.6435-9/127554944_122773666307200_7027388157160147883_n.jpg?_nc_cat=104&ccb=1-7&_nc_sid=833d8c&_nc_ohc=X96lnmpZaBQQ7kNvwHjOhM4&_nc_oc=AdqzlnJjMsllWlRrHoZHp0EGos0SxYgi_iKHiY8raaWg3rYPmT177KuaQCFan5u8QrVByRorfe4HFcuOSOVyAV4e&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=gFMeTQDE1w5sN-YLK1VY6g&_nc_ss=7b2a8&oh=00_Af4fo4qfIIgP5jL-US4CMZBjB8uVPWIwVtXpWpgUl0HiTQ&oe=6A381CAC"
	],
      content: `"Micropia" Museum of the microbes at Amsterdam one of the greatest places that I\'d like to visit
The only museum in the world revealing the world of microscopically small Life...`
    },

	{
      title: "",
      date: "2020-11-21",
      photos: [
        "https://scontent.ftlv20-2.fna.fbcdn.net/v/t1.6435-9/126961990_120776496506917_5607494957397809953_n.jpg?_nc_cat=101&ccb=1-7&_nc_sid=833d8c&_nc_ohc=NHexdGxhhMwQ7kNvwFdcqCj&_nc_oc=AdotFBsLGSto5eVyC-7B33hOAqVewHi1dAXeZPN6VTv6iUy0zGmrn_6fEYvxvDVpsoXeJO8jYJBduBKEG-jGVspC&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=lf4pVUKAcRYD2AhiIhxAbQ&_nc_ss=7b2a8&oh=00_Af4hkoihd3m5czj-MHv3hBaD3OoV1fMS0shtslerbTvLZQ&oe=6A37F583",
		"https://scontent.ftlv20-1.fna.fbcdn.net/v/t1.6435-9/126907384_120776519840248_8016984307475229862_n.jpg?_nc_cat=106&ccb=1-7&_nc_sid=833d8c&_nc_ohc=VitTgm0lpr8Q7kNvwEoFxDE&_nc_oc=Ado0oKljXBnbaD-40YS22zERYkRXLC_jQ-MMayCogEQwD67J2dcMdWgieKamqvC59sQIhqtJCG8a2bKhH86bsK47&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=0iyy-ead2ycEqa_wTxnoqQ&_nc_ss=7b2a8&oh=00_Af74c4H-HNIxxDteWq0KGd0oMfyvfy7KaCxwfZmSkUBtVw&oe=6A3809C1"
      ],
      content: `الأحماض الأمينية ( Amino acids)‏ هي وحدات البناء الرئيسية للبروتين والببتيد.
الأحماض الأمينية هي مجموعة من المركبات العضوية يلي موجود فيها مجموعة أمين (NH-2) مشتبكة مع مجموعة كربوكسيل (–COOH) على الاقل`
    },

	{
      title: "",
      date: "2020-11-20",
      photos: [
        "https://scontent.ftlv20-3.fna.fbcdn.net/v/t1.6435-9/126837653_120213036563263_1243855937491339010_n.jpg?_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=UkRozI4Dm7gQ7kNvwFhqgKP&_nc_oc=AdonZ8X1bp0QTJm5lbvc6Men4neojgxYf9A7-47aUJsyVb-D-sc-iLkdyG2YtZiOaYtRPT9ppG5nQmRs_-j95cUl&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=3d0P1YKFJPrHBObBtz6N0A&_nc_ss=7b2a8&oh=00_Af6_vr94jO1uzgEHwVDtHi2HGyl9oKjTkPS5qhSyDdSDDw&oe=6A37F0A8"
      ],
      content: `Me in a nutshell`
    },

	{
      title: "",
      date: "2020-11-20",
      photos: [
        "https://scontent.ftlv20-2.fna.fbcdn.net/v/t1.6435-9/126625628_120193283231905_8398550013856617392_n.jpg?_nc_cat=101&ccb=1-7&_nc_sid=833d8c&_nc_ohc=8udpIdwMhiUQ7kNvwFK3GqR&_nc_oc=AdpotdQ2pXpvU1oUwBjQNwpkOahnlKnw9dTt8zFMUNZy9HGq7GCIi3TaKkAtRe3Q75ZGVtc6SKtyo8RDpYBVX0Cw&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=g47NjgkvnOdKX8ynMWvZOw&_nc_ss=7b2a8&oh=00_Af4eBqv46-EvaB8YsT7MduPRflFLk9sU8YAAe5TMlV4E8A&oe=6A381AF0",
		"https://scontent.ftlv20-2.fna.fbcdn.net/v/t1.6435-9/126858158_120193309898569_398820457466077941_n.jpg?_nc_cat=101&ccb=1-7&_nc_sid=833d8c&_nc_ohc=0oCe_w4n-gYQ7kNvwGbEMSg&_nc_oc=AdobHp-JjeTd8zGoXDM-FrKVDaQ10UYHgjrXWBZ4Gx0hzqyxi4XGggcKJJ3ANTwLeK5zPxoG676Vju0zY82lkPv4&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=k7SC8xGoyYTqtES8EoRSIg&_nc_ss=7b2a8&oh=00_Af63O0rhYjKQmt0-_EM4dHVglYpmNHrEXhxK3TGI00lYKg&oe=6A382586"
      ],
      content: `The genes game 🥰`
    },

	{
      title: "",
      date: "2020-11-9",
      photos: [
        "https://scontent.ftlv20-2.fna.fbcdn.net/v/t1.6435-9/124250524_111503830767517_9010266638401824983_n.jpg?_nc_cat=100&ccb=1-7&_nc_sid=833d8c&_nc_ohc=dH9HhQHt-uUQ7kNvwHTjOKL&_nc_oc=AdrcBkiA1D-2Cpk09b5zzp2KZcz9PBMTgLhFbIsHq0mMiZ9ejW98QFDu_nbL4IaIiaXqccXdkmKBJGH0qTa0YXOU&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=JPBneUYUPKWebpytrQJUFg&_nc_ss=7b2a8&oh=00_Af7E9hQy2J_GrBjqam3dlFZ88mQe3cs3NmoRibJOOaDH-g&oe=6A382691"
      ],
      content: `Foolish tree huggers`
    },

	{
      title: "",
      date: "2020-11-9",
      photos: [
        "https://scontent.ftlv20-3.fna.fbcdn.net/v/t1.6435-9/124571076_111447727439794_8916774573109896112_n.jpg?_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=C3f8osaPsAwQ7kNvwETeRCG&_nc_oc=AdoRD93bntZk-qLCFpBrQI39HzziLyZ3aEmjwbksQ9ZlyF7KB3mRacZRDPh5U2RCS_jNihG6dpEP4x8MUj7OScnG&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=H8no8p-P7Kkk3loE-09f-w&_nc_ss=7b2a8&oh=00_Af4j78PdCEV4_DEh65ID8VTGFMYdBW8wQu6GSa6MpgodDw&oe=6A381D11"
      ],
      content: `RNA:  AAAAAAAA`
    },

	{
      title: "",
      date: "2020-11-9",
      photos: [
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t1.6435-9/124489165_111203897464177_4095720523580766624_n.jpg?_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=rXNVlh8_RFwQ7kNvwF4xfFj&_nc_oc=AdptPq1IKwwO1R4LQsTD1L08YQkff4hcsQGDRqk76wC32MX9yMKlm9NpW3olYz_fSJnErcyhKNuMDwwxz2ZEu9uC&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=XAdZKWY2yjyg0BtUXh6oWQ&_nc_ss=7b2a8&oh=00_Af4wAsbMTIKXF1w1IvwlSDbw6IHoNXw9SGx5l1uc-jrySA&oe=6A37FB4F",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t1.6435-9/124623741_111203930797507_3704191983788561324_n.jpg?_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=ijeDQTNdHewQ7kNvwHddGwG&_nc_oc=AdrGqwcdHRKCOm9spUY1usc24l-wUCDjnpMWrSD2dl5sd3UeqFMOIOjfMzdDOLp0rQJMqbvvexcyp7lRWAdZd_z5&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=aP4v6XI7INEssEQNllsYrA&_nc_ss=7b2a8&oh=00_Af69HUIByC3Vviid5u011sEQ6J_wdGmq8bZNymWdqkEAzg&oe=6A37F373",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t1.6435-9/124624874_111203954130838_2354619861861359650_n.jpg?_nc_cat=108&ccb=1-7&_nc_sid=833d8c&_nc_ohc=MCs-K7OakPMQ7kNvwF8BVfZ&_nc_oc=AdrXe2Ony9hoHpvqU98WuoSvNLQObOmDAHQTYAq9FmFVVz2prUP3Bgq5MevtmSJGwtp-8-lKEPvJSUBde5m2euf_&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=uew3F8vmRpEyaOal2d5BOA&_nc_ss=7b2a8&oh=00_Af7fgTvHsCpLBrOdE_D2WH75VoLXAJGHiDi4WWBiK84xxQ&oe=6A38091B",
	  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t1.6435-9/124643331_111203980797502_2654554848403633280_n.jpg?_nc_cat=111&ccb=1-7&_nc_sid=833d8c&_nc_ohc=5YToLg8Cay0Q7kNvwE8IHQE&_nc_oc=AdrB9aQrq-9WrRXUSaYsChJUx3WWJL3EWEnU8YtHM3KUWkNP5O3RpOOEbuVqN95gYgZcsm2gpLZpzhAHQ6BxdPvm&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=Ac9ebWCX3b3v4UrC47uW7w&_nc_ss=7b2a8&oh=00_Af7fZ-HDpK3S9HNf3OIpdMSGWKgmAAEocdlxlGbloJSRRg&oe=6A3822AE"
	],
      content: `● في غلط شائع أنه بس الشجر والنباتات بتقدر تعمل عملية التركيب الضوئي وانه غابات الأمازون هي المصدر الأساسي لإنتاج الاكسجين بس الواقع غير هيك
● بقدر العلماء أنه 50-80٪ من إنتاج الأكسجين على الأرض بيجي من المحيط.
معظم هذا الإنتاج من العوالق المحيطية زي النباتات الطافية والطحالب وبعض البكتيريا يلي بتقدر تعمل تمثيل ضوئي.
نوع معين من البكتيريا اسمه Prochlorococcus وهو أصغر كائن حي قادر على علمية التمثيل الضوئي على الأرض بس هاي البكتيريا الصغيرة بتنتج تقريبًا 20٪ من الأكسجين في محيطنا الحيوي (اكمل القراءة وستجد التعريف) بأكمله وهاي النسبة أعلى من كل الغابات الاستوائية المطيرة على الأرض كلها.
● بس هاد بعنيش أنه العالم بخير وكلشي صبابا واحنا عايشين بكوكب زمردة ومنقدر نعيش بدون أشجار
 البحار عم تتلوث ونسبة كبيرة من الحياة البحرية عم تموت والأشجار عم تنقطع وهاد الاشيا بتعمل زيادة فغازات الدفيئة وثقب الاوزون عم يزيد ويكبر بسبب قلة الاكسجين وبالتالي هاي العوامل بتؤدي للاحتباس الحراري يلي عم يصير والتغيرات المناخية
***تعريف صغير للمحيط الحيوي:
هو الحيز يلي موجود فيه الحياة وبمتد من أكبر عمق موجود فيه  الحياة في البحار لحد أعلى ارتفاع موجود عليه الحياة في الجبال.
ومكوناته:
1) بشمل كل الكائنات الحية
2) أجزاء من القشرة الأرضية
3) الطبقات السفلى من الغلاف الجوي
4) أعماق البحار ( الغلاف المائي)`
    },

	{
      title: "",
      date: "2020-11-09",
      photos: [

      ],
      content: `I tried to swim to the side
But my feet got caught in the middle
And I thought I'd see the light
But oh, no
I was just stuck on the puzzle`
    },

	{
      title: "",
      date: "2020-11-08",
      photos: [
        "https://scontent.ftlv20-3.fna.fbcdn.net/v/t1.6435-9/124478225_110743917510175_9023232249619987809_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=w2LpX_wNdwYQ7kNvwHKRYBY&_nc_oc=Adq1sFLqqb3PylJvnSD8kvlw99gfWm02rnAaASUu358EglQvOnamWD3l2VZb3Bk4TwEzdROYN1UqlMSnnGuDeSSl&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=iDKJJ6CSIYRw0Lx_6lQkyw&_nc_ss=7b2a8&oh=00_Af7kGu-0p0hQne7oLo3o7cgEXWAHR4j92zbCzJHeKAz1zw&oe=6A38027B"
      ],
      content: `This is the most detailed image of the inner cellular life ever taken.
There are more than 100 trillion cells in the human body`
    },

	{
      title: "",
      date: "2020-11-8",
      photos: [
	  "https://scontent.ftlv20-2.fna.fbcdn.net/v/t1.6435-9/124801001_110652034186030_6765917709715882898_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=833d8c&_nc_ohc=uFIhETcSEv0Q7kNvwG25nyE&_nc_oc=AdrRhcM6cpj-wBpudxyc6nD-uzGBBmdxwB2YibUzk377Avc7h7UaHRWi_0BXU44_DtPp4_zBr9sY9KSlOFOBXQE7&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=zI56yz8_hQJGWnDw6-UVEg&_nc_ss=7b2a8&oh=00_Af4jLV7ZzhewAyVW7A9fD3TNEkF1qlFOfMsRJdijbpZDfg&oe=6A37FBF5",
	  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t1.6435-9/124367551_110652060852694_3029223177671412611_n.jpg?_nc_cat=109&ccb=1-7&_nc_sid=833d8c&_nc_ohc=PwA31WwwUMAQ7kNvwGcU9eY&_nc_oc=AdomPdD_3QhIANRFBYxkaWCgwAZrh0FSUKJObBqe6EshNJv4jccADotDy2mQHxtRpUcCTkOXn0kg975kaPdnoQep&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=Qfl389LUhj_GIk0nvO6_Bw&_nc_ss=7b2a8&oh=00_Af4V4y3TlaOOLSH5jeFBNU2gX141ibRfUQhng1CfE2VdiA&oe=6A381D0F",
	  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/videos/mus.mp4"
	],
      content: `أغلبنا سمع كلمة بوتوكس فشي مرحلة فحياته وأول ما نسمع هاي الكلمة منربطها دغري بعمليات التجميل بس البوتوكس مش بس بيستخدم بعمليات التجميل في استعمالات ثانية كثيرة بس قبل لنحكي عنها بدنا نعرف شو هو البوتوكس
● البوتوكس هو مادّة بروتينيّة بتتميّز بأنّها بتعيق عمل الاستيل خولين يلي هو واحد من النواقل عصبية يلي بعطي إشارة من الخلايا العصبية للخلايا العضلية وبحفزها على الانقباض أو التقلص (الشرح بالصور والفيديو تحت) فلما منحقن البوتوكس فالعضلات وبعيق افراز الاستيل خولين للسينابسا أو بالعربي التشابك العصبي وبالتالي بمنع أو بقلل تقلّص العضلة.
●طيب بعد ما عرفنا شو هو البوتوكس شو هي الاستعمالات تاعته؟
هاي بعض الاستعمالات اله:-
1) الاستخدام الأكثر شيوعاً فعالم التجميل غير الجراحي هو علاج التجاعيد فالوجه والرقبة.
2) فمجال المشكلات الجلدية بعالج البوتوكس حالات فرط التعرق فحيث بعمل على إيقاف تأثير الإشارات العصبية للغدد العرقية وبخف افراز العرق.
3) علاج الصداع النصفي المزمن  Migraine
4) الانقباض المتكرر لعضلات الرقبة (cervical Dystonia)، وهي حالة مرضية بصير فيها انقباض لاإرادي لعضلات الرقبة، ويلي بسبب التواءها بشكل مفاجئ لاإرادي ومؤلم، بساعد حقن البوتوكس على إرخاء هاي العضلات وبالتالي علاج هاي المشكلة.
5) تشنج العضلات في بعض الأمراض العصبية زي ضمور المخ، بصير تشنج لعضلات الأطراف (الساقين والذراعين) بحيث بتنجذب لجوا باتجاه جذع الجسم.
بساهم حقن البوتوكس فتقليل عوارض هاي الحالة بطريقة فعالة وعلاج اضطراب الحركة عند مرضى الشلل الدماغي.
6) بيستخدم البوتوكس كمام فطب العيون بحيث بساعد فعلاج حالات الحول وكسل العيون يلي بتصير نتيجة لعدم التكافؤ بين انقباض عضلات العين.`
    },

	{
      title: "",
      date: "2020-11-4",
      photos: [
  "https://scontent.ftlv20-2.fna.fbcdn.net/v/t1.6435-9/123764521_106858141232086_8099276397729435001_n.jpg?_nc_cat=102&ccb=1-7&_nc_sid=833d8c&_nc_ohc=PbassEzJCvYQ7kNvwGMChqP&_nc_oc=Adr3amMSNwfC_BfnR-JMDBtaUzNNqhr7zo1l80S8nJrRvXjx1UabRy3W3DZMdJ682KF3YbyVdFdY4K2nbLK9okP_&_nc_zt=23&_nc_ht=scontent.ftlv20-2.fna&_nc_gid=VxKxQHtSaX4OoIZDm5SjhQ&_nc_ss=7b2a8&oh=00_Af5z4DojtU7sNZugx7DDmrDgNxGNde5YCgY0ONXTJSsMqg&oe=6A382A4F",
  "https://scontent.ftlv20-3.fna.fbcdn.net/v/t1.6435-9/123729310_106858161232084_3177574936308390861_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=833d8c&_nc_ohc=ttZXrN3EOF4Q7kNvwH9dh6e&_nc_oc=Ado6An5ADl9xD9S-vGWzebJzgeurFGa6Eqf78jbB8u4meHQ3kEHZqATd5N_vlDJL6LVjLJeWWlia3HHCtkNOSTL7&_nc_zt=23&_nc_ht=scontent.ftlv20-3.fna&_nc_gid=GxXwe-V1AsvZMm-N7LeDOg&_nc_ss=7b2a8&oh=00_Af7hUXXYAQF_uAFF77avVPyIj-QraHdgh_svlx4erH8ZCg&oe=6A38262D",
  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t1.6435-9/123750099_106858197898747_2687431113543152938_n.jpg?_nc_cat=111&ccb=1-7&_nc_sid=833d8c&_nc_ohc=DIW0Q_qwIkAQ7kNvwGZrZi4&_nc_oc=AdpZ4da2PY6eha3HO37hWm3w43t_4flNj42YKEevNt44U4KsN5yJm7OLggWy5oYAnlUqrIWQd-OKg8tjglPpbLI9&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=yGov38E0zLuBY6XCEqLBsA&_nc_ss=7b2a8&oh=00_Af7qKEIIS8OtdttW8hpZ4kh46nw6HVFLPoseLBgPhoHdCQ&oe=6A3823F1",
  "https://scontent.ftlv20-1.fna.fbcdn.net/v/t1.6435-9/123505770_106858224565411_7257743013202387148_n.jpg?_nc_cat=106&ccb=1-7&_nc_sid=833d8c&_nc_ohc=WXC8wnoLGcoQ7kNvwHwpMU5&_nc_oc=Adrxk4kMG4pElpfZk27t4vFWdczlqTe3tA5SnS5fVUt9fkQ7gl0DpQUxBkyghnKGyjR-sncw8ozYASL64yw-NLq_&_nc_zt=23&_nc_ht=scontent.ftlv20-1.fna&_nc_gid=GCraZahdaIySr8quMQLkmQ&_nc_ss=7b2a8&oh=00_Af73ZXiO_N-Ves3Rb49Q4rOklSXE3zB8aOwhio6dzXm4yg&oe=6A380729"
],
      content: `● أكيد معظمنا سمع بمصطلح Déjà Vu بس هل منعرف شو معناه؟ مصطلح Déjà Vu هو كلمة فرنسية معناه شفته من قبل- Already seen أغلبنا مر بهاي الحالة يلي منحس لثواني أنه عشنا أو شفنا هاي اللحظه من قبل وبصيبنا نوع من الحيرة بس بنعرفش التفسير العلمي لإلها في كثير تفسيرات سمعناها زي انه:-
1) هاي الخيال البسيط لدى الإنسان.
2) إنّها جزء مجهول من ذكريات قديمة.
3) أنّه الجنين خلال مراحل الحمل بشوف شريط حياته، وبالتالي يلي بحس فيه هو نتيجة أنه تذكر شو شاف وهو فرحم امه فبحس أنه الموقف مألوف وهاد التفسير الخزعبلاتي الأكثر شيوعًا يلي بحكولنا اياه سيادنا.
4) تناسخ الأرواح.
● طب بلاش لف ودوران شو التفسير العلمي الصحيح لهاي الظاهرة؟
التفسير العلمي الأكثر دقّة والاكثر منطقيّة لهاي الحالة برجع لعمليّة نقل المعلومات عن طريق الأعصاب للمخ، لما نتعامل مع موقف أو حدث معيّن بتم نقل هاي المعلومات لل medial temporal lobe  يلي هو الجزء من المخ يلي مسؤول عن تخزين الذاكرة فشكل عام جوا هاي المنطقة في اشي اسمه الHippocampus المسؤول عن الذاكرة وتحديدا عن الذاكرة طويلة الأمد والتعرف على الأنماط المعروفة من قبل، بس يصير معك اشي بروح على الذاكرة قصيرة الأمد بعدين بتسجل بالذاكرة طويلة الأمد
فحسب نظرية dual processing theory مرات بصير عدم تزامن فتخزين الذاكرة يعني بتسجل فالاول فالذاكرة طويلة الأمد يعني ذكرى قديمة، بفارق اجزاء من الثانية من ما يسجلها على أنها ذكرى قصيرة الأمد  يعني ذكرى جديدة، فهاد عدم التزامن بخدع مخك وبخليك تفكر أنه انت عشت هاي اللحظه من قبل.
https://www.scientificamerican.com/.../can-science.../`
    },


],
  wednesday: [

/*

كيف يمكن لخلية واحدة أن "تعرف" مكانها في الجسم؟ — كيف تعرف الخلايا أنها يجب أن تصبح عينًا أو عظمًا أو جلدًا؟


لماذا لا تتعارك خلايا الجسم السليمة مع بعضها؟ — كيف تعرف الخلية أن الخلية الأخرى "من نفس الجسم"؟

هل النباتات تستطيع "تذكر" ما حدث لها؟ 🌱 — الذاكرة النباتية والتغيرات فوق الجينية.

هل البكتيريا يمكن أن "تتعاون" وتنتحر من أجل المجموعة؟ — السلوك الجماعي والموت المبرمج عند الكائنات الدقيقة.

كيف يمكن لطفيلي أن يجعل مضيفه يتصرف بطريقة تزيد احتمال افتراسه؟ — تطور السلوك كجزء من دورة حياة الطفيلي.

لماذا بعض الكائنات لديها أعضاء لا نعرف حتى الآن لماذا تطورت بهذه الطريقة؟

الدماغ الذي يأكل نفسه أثناء النوم — ماذا يحدث فعلًا للخلايا العصبية خلال النوم؟

	  {
      title: "",
      date: "2026-07-22",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/cheerio1.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/Cheerios2.png"
		   ],
      content: ``
    },*/
	    {
      title: "",
      date: "2026-12-23",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/share.webp",
		   ],
      content: `side by side, through happiness and sadness, through success and failure, and through the beautiful and difficult moments of life. That is what a genuine relationship should feel like.

Why Should Couples Share Their Problems, Fears, and Feelings With Each Other?

One of the most beautiful things about being in a relationship is knowing that you do not have to face everything in life alone.

A relationship should never be limited to beautiful moments, laughter, romantic gestures, and happy memories. A genuine relationship should also be a safe space where both people can express their worries, talk about their struggles, share their fears, and admit when they are not doing well.

Sometimes, a person goes through a difficult day, faces a problem they cannot solve, or carries an emotional burden they do not know how to explain.

And instead of talking about it, they choose to remain silent.

Not because they do not trust their partner, but because they are afraid of becoming a burden. They worry that sharing their problems might make the other person feel stressed, ruin their mood, or add unnecessary pressure to their life.

But here is something important to remember:

Love is not about sharing only the beautiful parts of your life. It is also about allowing someone to be there for you when life becomes difficult.

You should never feel that you have to be strong all the time around the person you love. You should not have to hide your sadness, pretend that everything is fine, or deal with every problem on your own just because you do not want to worry them.

Just as you want to be beside your partner when they are happy, you should also allow them to be beside you when you are struggling.

And just as you enjoy sharing your achievements, dreams, and exciting moments, you should feel equally comfortable sharing your disappointments, fears, and insecurities.

1. Sharing Your Problems Does Not Mean Making Them Someone Else's Responsibility

There is a difference between expecting someone to solve all your problems and simply allowing them to understand what you are going through.

You do not always need advice. You do not always need solutions. Sometimes, you simply need someone who will listen without interrupting, judge you, or make you feel that your emotions are too much to handle.

Sometimes, all you need is to hear:

"I'm here for you."

"Tell me what's bothering you."

"You don't have to deal with everything alone."

"We'll figure things out together."

These simple words can make a difficult day feel a little lighter.

The purpose of sharing is not to transfer your responsibilities to your partner. It is to let them become part of your emotional world and give them the opportunity to support you.

2. Never Assume That Your Problems Will Make You a Burden

One of the biggest mistakes people make in relationships is believing that they must protect their partner from every negative emotion they experience.

They keep their worries to themselves, hide their frustrations, and sometimes pretend to be happy even when they are struggling internally.

But a relationship should not require you to hide your humanity.

Your partner is not supposed to know only the version of you that smiles, laughs, and has everything under control.

They should also have the opportunity to know the version of you that gets overwhelmed, feels uncertain, becomes anxious, or simply needs reassurance.

Of course, this does not mean ignoring your partner's emotional capacity or expecting them to be available every second. Healthy communication also means respecting each other's boundaries and choosing appropriate moments to talk.

But there is a difference between respecting someone's emotional space and permanently excluding them from your struggles.

If you love someone, give them the chance to stand beside you, just as you would want them to stand beside you when they need support.

3. Emotional Support Should Go Both Ways

A healthy relationship should never become a situation in which one person is always listening, comforting, understanding, and supporting, while the other person rarely makes an effort to do the same.

Both partners have feelings. Both experience difficult days. Both need reassurance sometimes.

There will be moments when one person needs to talk and the other needs to listen. On another day, their roles may be reversed.

And that is perfectly normal.

The beauty of a genuine relationship lies in knowing that you do not always have to be the strong one.

You can have difficult moments without feeling guilty. You can express your emotions without being judged. You can ask for support without feeling that you are asking for too much.

Emotional intimacy grows when both people feel equally safe being vulnerable.

4. Share the Small Things, Not Just the Big Problems

Communication should not begin only when something goes wrong.

It is equally important to share the little details of everyday life.

Tell your partner about something funny that happened during your day. Share an interesting thought, a small achievement, a new dream, or even something that annoyed you for no particular reason.

Talk about what made you smile and what made you uncomfortable.

These small conversations may seem ordinary, but they gradually create a deeper sense of connection.

They make both partners feel involved in each other's lives, rather than simply meeting at the end of the day and discussing major events.

Sometimes, intimacy is not built through grand romantic gestures. It is built through ordinary conversations that make two people feel genuinely connected.

5. Learn to Listen Without Judging or Minimizing Feelings

Being emotionally available is not only about encouraging your partner to talk. It is also about how you respond when they finally do.

If someone trusts you enough to share their fears, do not make fun of them.

If they tell you something is hurting them, do not immediately dismiss it by saying that they are exaggerating.

If they share something personal, do not use it against them during future arguments.

And if they come to you with a problem, do not always assume that they want you to fix it.

Sometimes, they simply want to feel understood.

A safe relationship is one in which both people know that their vulnerability will be treated with care, respect, and kindness.

Trust is not built only through promises. It is built through the way we treat each other's most sensitive moments.

6. Do Not Expect Your Partner to Read Your Mind

Another important part of emotional intimacy is understanding that even the person who loves you deeply cannot always know what is happening inside your mind.

Your partner may notice that something is wrong, but they cannot always understand exactly what you need unless you communicate it.

Sometimes, silence creates unnecessary distance. One person assumes the other should understand, while the other has no idea what is happening.

Instead of expecting your partner to guess, try saying:

"I'm having a difficult day, and I would really like to talk."

"I don't need a solution right now. I just need you to listen."

"Something has been bothering me, and I want to share it with you."

"I could really use some reassurance today."

These conversations create understanding and prevent unnecessary misunderstandings.

Remember, communication is not a sign of weakness. It is one of the foundations of a healthy relationship.

7. Be Each Other's Safe Place, Not Another Source of Pressure

Life already comes with enough responsibilities, uncertainties, disappointments, and unexpected challenges.

A relationship should ideally provide a sense of emotional security rather than becoming another place where someone feels they must constantly defend their feelings.

This does not mean that couples should never disagree, argue, or experience difficult conversations.

Disagreements are natural.

What matters is how both people handle them.

Even during arguments, there should be respect. Even when emotions are high, there should be an effort to understand rather than hurt each other.

The person you love should not be afraid that expressing sadness will lead to criticism, that admitting a mistake will lead to humiliation, or that sharing a weakness will eventually be used against them.

A safe emotional environment allows both partners to be honest without constantly fearing the consequences of being vulnerable.

8. Love Is About Sharing Both the Weight and the Beauty of Life

Imagine coming home after an exhausting day and being able to tell your partner:

"Today was difficult. I have so much on my mind, and I just need to talk to you."

Imagine knowing that you can say those words without worrying that you are ruining their day or becoming an inconvenience.

Imagine being able to celebrate your smallest achievements together, laugh about meaningless things, discuss your biggest dreams, and comfort each other when things do not go as planned.

That is a beautiful kind of companionship.

It is not about two people who never struggle. It is about two people who understand that life will sometimes be difficult, and who are willing to face those moments with patience, understanding, and mutual support.

And perhaps one of the most meaningful things you can offer someone is the reassurance that they do not have to pretend to be okay around you.

The Final Thought:

A relationship is not a competition to see who can endure more pain in silence.

It is not about who is stronger, who needs less support, or who can hide their emotions better.

It is a partnership in which two people share the responsibilities, uncertainties, happiness, sadness, and unexpected challenges that life brings.

Never make the person you love feel that they have to experience their hardest moments alone.

Do not wait until they are completely overwhelmed before asking how they are doing. Do not assume that their silence means everything is fine. And do not make them feel guilty for needing emotional support.

Just as you want to be their comfort during difficult days, allow them to become yours.

Because loving someone means more than being there when life is beautiful. It means creating a relationship in which neither person feels they have to face the difficult parts of life alone.

The most beautiful relationships are not necessarily those without problems, but those in which both people feel safe enough to share them, strong enough to support each other, and loved enough to know that they do not have to carry everything alone.`
    },
	  {
      title: "",
      date: "2026-12-23",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/effict.webp",
		   ],
      content: `your environment may be shaping your evolution, but what if you are also shaping the environment that will determine the evolution of future generations?

Can Living Organisms Shape Their Own Environment and Influence Their Future Evolution? The Science of Niche Construction

Imagine an organism that does more than adapt to its surroundings. Instead of simply responding to environmental conditions, it actively changes them, creating a new environment that influences its own survival and the evolutionary trajectory of future generations.

In this scenario, evolution is no longer viewed as a process in which the environment shapes organisms alone. Organisms themselves also modify the environment, and those modifications can influence the conditions under which evolution takes place.

This idea is known as Niche Construction Theory, or the theory of ecological niche construction.

It introduces a fascinating possibility: living organisms are not merely passive products of evolution. Through their activities, they can also influence the environmental pressures that shape their descendants.

But how does this process work, and how can the construction of a dam, the modification of soil, or even the creation of a new habitat influence evolution over generations?

1. What Exactly Is Niche Construction?

In traditional evolutionary biology, natural selection is commonly described as a process in which environmental conditions favor organisms with certain inherited characteristics.

For example, if an environment becomes colder, individuals with traits that improve survival in cold conditions may have a reproductive advantage. Over generations, those traits may become more common within the population.

Niche construction adds another dimension to this relationship.

It proposes that organisms can actively modify important aspects of their surroundings through their behavior, metabolism, and ecological activities.

These modifications can change the environmental conditions experienced by the same organisms and by future generations.

In other words, organisms do not simply adapt to the world around them. They also participate in creating the world to which they and their descendants must adapt.

This creates a continuous relationship between biological evolution and environmental modification.

2. The Beaver: An Animal That Literally Rebuilds Its Environment

One of the most remarkable examples of niche construction comes from beavers.

Beavers are well known for building dams using branches, logs, mud, and other natural materials. However, the consequences of this behavior extend far beyond the construction of a physical barrier across a stream.

When a beaver dam blocks flowing water, it can create a pond or wetland, dramatically changing the surrounding ecosystem.

These changes can include:

Altering the speed and direction of water flow.
Creating new aquatic habitats.
Increasing water retention in the surrounding landscape.
Changing sediment deposition and nutrient distribution.
Influencing vegetation and the distribution of other animal species.
Modifying local temperature and moisture conditions.

In some locations, beaver activity can transform relatively narrow streams into extensive wetland systems.

One particularly fascinating example is a massive beaver dam in Canada's Wood Buffalo National Park, which has attracted attention because of its enormous size and visibility in satellite imagery.

Its existence demonstrates how the activities of a relatively small animal can produce environmental changes on a remarkable geographical scale.

But the most important point is not simply that beavers build dams. It is that the environments they create can influence the survival and ecological conditions of generations that come after them.

3. How Can Changing the Environment Influence Evolution?

This is where niche construction becomes particularly interesting.

Imagine a population of beavers living in a landscape containing small streams.

Over time, their dam-building activities create ponds and wetlands. These newly formed habitats change the availability of food, water, shelter, and other ecological resources.

As a result, the environmental conditions experienced by subsequent generations may differ significantly from those experienced by their ancestors.

These changes can alter the selective pressures acting on the population.

For example, traits that influence how efficiently beavers construct dams, locate building materials, or exploit wetland resources may become more or less advantageous under the modified conditions.

This does not mean that every environmental change automatically produces genetic evolution.

For evolution to occur through natural selection, relevant inherited variations must exist, and those variations must influence reproductive success.

However, niche construction can change the conditions under which natural selection operates.

This creates an evolutionary feedback loop:

Organisms modify their environment.
The modified environment changes ecological conditions.
These conditions influence survival and reproduction.
Natural selection may favor certain inherited characteristics.
Future generations continue interacting with an environment partly shaped by their ancestors.

In this way, organisms can influence the evolutionary pressures acting on their own populations.

4. Humans Are Perhaps the Most Powerful Niche Constructors

Although beavers provide an excellent natural example, humans represent one of the most extensive examples of niche construction.

Throughout history, humans have transformed their surroundings through agriculture, construction, irrigation, domestication, and technological development.

Consider agriculture.

When humans began cultivating plants and modifying landscapes for food production, they changed soil conditions, water availability, vegetation patterns, and the distribution of other organisms.

These environmental modifications also created new selective pressures.

One well-known example involves the domestication of animals.

Humans created environments in which certain characteristics, such as docility, growth patterns, and behavior, became advantageous.

Over generations, artificial selection changed the genetic characteristics of domesticated populations.

Humans also constructed environments that influenced their own evolution.

The development of agriculture, permanent settlements, and animal domestication changed human diets and patterns of exposure to infectious diseases.

One particularly well-studied example is the evolution of lactase persistence in some human populations.

The ability to digest lactose into adulthood became more advantageous in certain populations with a long history of dairy farming and milk consumption.

This illustrates how cultural practices can modify environmental conditions and contribute to evolutionary changes.

The relationship between humans and their environment is therefore not one-directional. Human activities can create conditions that influence subsequent biological evolution.

5. Can Organisms Create Evolutionary Advantages for Their Descendants?

One of the most interesting aspects of niche construction is that environmental modifications can persist beyond the lifetime of the organisms that created them.

Imagine an animal that constructs a shelter, modifies the soil, or creates a stable water source.

Its descendants may inherit an environment that is already different from the environment experienced by previous generations.

This phenomenon is sometimes described as ecological inheritance.

Unlike genetic inheritance, which involves the transmission of DNA from parents to offspring, ecological inheritance involves the transmission of environmental conditions or resources created or modified by previous generations.

Examples include:

Beavers passing on landscapes containing dams and established wetlands.
Plants modifying soil chemistry in ways that influence future generations of vegetation.
Earthworms changing soil structure and nutrient availability.
Social insects constructing colonies and nests that provide environmental conditions for subsequent generations.

These examples demonstrate that organisms can leave behind more than genetic information.

They can also leave behind modified environments that influence the ecological circumstances of their descendants.

This creates an additional pathway through which biological history can influence future generations.

6. Could Niche Construction Change the Direction of Evolution?

Traditional explanations of evolution often emphasize how environmental conditions influence which inherited traits become more common.

Niche construction suggests that organisms can also modify those environmental conditions.

This does not mean that organisms consciously direct their evolution or deliberately create mutations that benefit future generations.

Rather, it means that their activities can alter the selective environment in ways that influence evolutionary outcomes.

For example, when an organism creates a new habitat, it may change the availability of resources, the intensity of competition, exposure to predators, or local environmental conditions.

These changes can create new selective pressures or weaken existing ones.

In some circumstances, niche construction may even contribute to evolutionary processes that reinforce the relationship between an organism and its environment.

This is sometimes described as an eco-evolutionary feedback.

The key idea is that ecological changes and evolutionary changes can influence one another over time.

7. Is Niche Construction an Alternative to Natural Selection?

An important scientific distinction must be made here.

Niche construction is not a replacement for natural selection, nor does it mean that organisms can control their evolutionary destiny.

Natural selection remains a fundamental mechanism of biological evolution.

Instead, niche construction expands the traditional picture by recognizing that organisms are not always passive recipients of environmental pressures.

They can modify the conditions under which natural selection operates.

The environment influences organisms, but organisms also influence their environments.

Both processes can interact across generations.

This perspective is especially important in ecology, evolutionary biology, behavioral science, and research into the relationship between organisms and their habitats.

8. What Does This Mean for the Future of Evolutionary Biology?

Niche construction encourages scientists to reconsider how they explain the relationship between life and the environment.

Instead of viewing ecosystems as fixed external settings in which evolution takes place, researchers can investigate how organisms continuously modify ecological conditions.

This has important implications for understanding:

The evolution of animal behavior.
The development of complex ecosystems.
The relationship between organisms and climate.
The evolution of agricultural species.
The long-term effects of environmental engineering by living organisms.
The interaction between cultural and biological evolution in humans.

It also provides a useful perspective for studying environmental change.

When organisms disappear or their populations decline, the consequences may extend beyond the loss of individual species. Entire ecological processes that once maintained or modified habitats may also disappear.

For example, the loss of ecosystem engineers such as beavers can alter wetland formation and the ecological processes associated with it.

This demonstrates that the role of an organism in an ecosystem cannot always be understood simply by examining what it consumes or where it lives. We must also consider how it changes the environment around it.

The Scientific Conclusion: Are Organisms Merely Products of Evolution, or Do They Also Shape Its Direction?

Niche construction introduces a powerful perspective on the evolutionary process.

Living organisms are shaped by their environments, but they also modify those environments through their behavior and ecological activities.

The consequences of these modifications can persist across generations, changing the conditions under which future organisms live, reproduce, and evolve.

From beavers transforming streams into wetlands to humans reshaping entire landscapes through agriculture and technology, life has repeatedly demonstrated its ability to modify the very environments that sustain it.

However, organisms do not consciously determine the direction of evolution. Their environmental modifications interact with genetic variation, natural selection, ecological conditions, and other evolutionary mechanisms.

Perhaps one of the most fascinating conclusions is that evolution is not simply a story of organisms adapting to a world that already exists.

It is also a story of organisms continuously changing that world, creating new ecological conditions that influence the evolution of life itself.

And this raises a profound question:

If living organisms can modify their environments, and those modified environments can influence the evolution of future generations, then to what extent is life not only shaped by evolution, but also an active participant in shaping its own evolutionary future?`
    },
	   {
      title: "",
      date: "2026-12-23",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/dna.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/Cheerios2.png"
		   ],
      content: `by exploring one of the deepest questions in the history of biology, we arrive at a fascinating possibility:

Could Life Evolve Without Genes? Exploring Primitive Genetic Systems Before the Emergence of Life as We Know It

When we think about life, we usually think of cells, DNA, RNA, and genes. These molecular systems carry the instructions that allow living organisms to develop, reproduce, and pass their biological characteristics to future generations.

But what if life existed before genes?

Could primitive chemical systems have developed the ability to preserve information, reproduce patterns, and undergo evolution before the emergence of DNA and the genetic machinery found in modern organisms?

This is not simply a science-fiction idea. It is one of the central questions in origin-of-life research, a scientific field investigating how non-living chemistry eventually gave rise to the first biological systems.

To understand this possibility, we need to travel billions of years into Earth's past, to a time when our planet was chemically and environmentally very different from what it is today.

1. Before Genes: What Was Earth Like?

Early Earth was a dramatically different environment. Volcanic activity, geological processes, chemical reactions, and various sources of energy created conditions in which simple molecules could interact and potentially form more complex organic compounds.

Scientists believe that different environments, including oceans, mineral surfaces, and hydrothermal systems, may have provided opportunities for prebiotic chemistry.

Over time, simple chemical building blocks could have participated in increasingly complex reactions.

However, there is an important distinction between producing organic molecules and creating life.

Finding amino acids, sugars, or nucleobases does not mean that life has emerged. The real challenge is understanding how these molecules could become organized into systems capable of maintaining themselves, processing information, and potentially reproducing.

This raises a fundamental question: Could the earliest stages of life's emergence have involved chemical systems that existed before modern genetic material?

2. The RNA World Hypothesis: Was RNA the First Genetic System?

One of the most influential scientific hypotheses concerning the origin of life is the RNA World Hypothesis.

According to this idea, RNA may have played a central role in the earliest stages of biological evolution, before DNA and proteins became the dominant components of modern life.

What makes RNA particularly interesting is that it can perform two important functions.

First, it can store genetic information through the sequence of its nucleotide building blocks.

Second, certain RNA molecules can accelerate chemical reactions, meaning they can function as biological catalysts.

These catalytic RNA molecules are known as ribozymes.

This combination of information storage and catalytic activity makes RNA an especially interesting candidate for an early genetic system.

In modern organisms, DNA primarily stores genetic information, while proteins perform most catalytic functions. RNA, however, can perform aspects of both roles.

This has led scientists to investigate whether early life could have relied on RNA-based systems before the evolution of the complex molecular machinery found in modern cells.

Nevertheless, important challenges remain. Researchers still need to understand how sufficiently long RNA molecules could have formed under prebiotic conditions, how they could have replicated, and how primitive replication systems could have become increasingly accurate and efficient.

The RNA World Hypothesis is influential, but it has not yet been proven as the actual historical pathway through which life originated.

3. Could Evolution Occur Before Genes Existed?

This is perhaps the most fascinating question in the entire subject.

We generally associate biological evolution with genes, mutations, inheritance, and natural selection.

But evolution, in its broader sense, requires populations of entities that reproduce or generate copies, exhibit variation, and differ in their ability to persist or reproduce.

Could something resembling this process have occurred before modern genes appeared?

Theoretically, primitive chemical systems could undergo evolutionary-like changes if they were capable of producing copies or maintaining patterns that varied between generations.

Imagine a chemical system that helps produce molecules resembling itself. Some variations might make the system more stable or improve its ability to generate additional copies.

Over time, those variations could become more common.

This idea is connected to prebiotic evolution and chemical selection.

It suggests that certain evolutionary principles might have operated before the emergence of fully developed biological organisms.

However, scientists have not established that a completely gene-free living organism ever existed. The distinction is between chemical systems exhibiting evolutionary-like behavior and biological evolution based on established genetic inheritance.

4. Were There Genetic Systems Before RNA?

Another major question is whether RNA was actually the first molecule capable of storing hereditary information.

Could simpler molecular systems have existed before RNA-based genetics?

Researchers have investigated several alternative possibilities, including:

Peptide Nucleic Acids (PNA): These are nucleic-acid-like molecules with a different molecular backbone from DNA and RNA. They can bind complementary nucleic acid sequences and are studied as possible models for alternative genetic systems.
Primitive Peptide Systems: Chains of amino acids may have participated in early chemical networks, potentially contributing to the development of more complex molecular interactions.
Other Informational Polymers: Scientists have explored whether alternative molecular structures could store and transmit sequence-based information under prebiotic conditions.

These possibilities are scientifically interesting because they demonstrate that information storage is not necessarily restricted to the exact molecular architecture used by modern DNA.

However, there is currently no conclusive evidence that PNA or any other proposed alternative polymer was the actual genetic material of the earliest life.

They remain research models that help scientists investigate possible chemical pathways toward biological inheritance.

5. Could Life Exist Without DNA?

Interestingly, the answer is already yes, depending on what we mean by life.

Some viruses use RNA rather than DNA as their genetic material.

This demonstrates that DNA is not an absolute requirement for storing biological information.

However, viruses depend on host cells to reproduce, and whether viruses should be considered fully living organisms remains a subject of scientific and philosophical discussion.

The more difficult question is whether a living system could exist without any genetic material or hereditary information whatsoever.

All known cellular life depends on mechanisms for storing and transmitting biological information.

Without some form of inheritance, it would be difficult for beneficial variations to accumulate across generations, making Darwinian evolution impossible in its conventional form.

Therefore, the possibility of life without DNA is established, but the possibility of sustained biological evolution without any hereditary information remains unsupported by current evidence.

6. What If Life Began With Chemical Networks Instead of Genes?

Another important scientific perspective is known as the Metabolism-First Hypothesis.

Rather than proposing that genetic molecules appeared first, this hypothesis explores whether networks of chemical reactions could have emerged before sophisticated genetic systems.

According to this perspective, early chemical systems may have consisted of interconnected reactions in which the products of one reaction helped sustain other reactions.

Over time, these networks might have become increasingly organized and capable of maintaining their chemical activity.

This raises the possibility that the earliest stages of life's emergence involved self-sustaining chemical networks rather than individual genetic molecules.

There are several broad approaches to this question:

Information-first models: These emphasize the emergence of molecules capable of storing and transmitting hereditary information.
Metabolism-first models: These emphasize the emergence of interconnected chemical reactions capable of sustaining themselves.
Co-evolution models: These propose that chemical networks, genetic molecules, and primitive compartments may have developed together through gradual interactions.

Scientists have not reached a definitive conclusion about which of these possibilities best describes the actual origin of life.

It is also possible that the emergence of life involved several overlapping processes rather than one single starting point.

7. How Are Scientists Testing These Ideas?

Researchers are not relying entirely on theoretical arguments. They are conducting laboratory experiments to investigate whether primitive chemical systems could have emerged under conditions resembling those of early Earth.

Some important research directions include:

Investigating how simple organic molecules can form more complex structures under prebiotic conditions.
Studying RNA molecules capable of catalyzing reactions and participating in replication-related processes.
Investigating fatty-acid vesicles that can form spontaneously and potentially serve as primitive compartments.
Exploring whether chemical reactions can continue within these compartments.
Studying molecular systems capable of producing variations and maintaining certain chemical patterns across successive generations.

One particularly important area involves protocells.

Protocells are laboratory models of primitive cell-like structures. They can contain simple molecular components within membrane-like boundaries, allowing researchers to investigate how compartmentalization may have contributed to the emergence of early life.

The development of protocells is especially interesting because modern cells depend on several interconnected features: genetic information, chemical metabolism, and physical boundaries separating the internal environment from the outside world.

Understanding how these features could have emerged and become integrated is one of the major challenges in origin-of-life research.

8. Why Does This Matter Beyond Understanding Earth's History?

Understanding whether evolution could have begun before modern genes appeared has implications that extend far beyond the history of our own planet.

If life emerged through multiple stages of chemical organization, rather than through the sudden appearance of a fully developed biological system, this could fundamentally change how we search for life elsewhere in the universe.

Perhaps life does not necessarily need to begin with the exact molecular systems found in modern terrestrial organisms.

Other environments might support different forms of prebiotic chemistry, potentially leading to biological systems with alternative molecular structures.

This is particularly relevant to astrobiology, which investigates the possibility of life beyond Earth.

If researchers can identify the minimum chemical requirements for information storage, self-organization, and evolution, they may be able to recognize potential biological systems even when they differ significantly from life as we know it.

It could also help us understand whether life is a rare outcome of Earth's particular history or a possible consequence of certain chemical conditions occurring elsewhere.

The Scientific Conclusion: Did Evolution Begin Before Genes?

We still do not know exactly how the first hereditary system emerged, whether RNA was the earliest genetic molecule, or whether simpler chemical systems preceded it.

However, research into prebiotic chemistry suggests that the transition from non-living matter to biological life may have involved several gradual stages.

Before modern DNA, proteins, and cellular structures appeared, there may have been molecular systems capable of chemical organization, information preservation, and primitive forms of reproduction.

These systems could have provided the foundations upon which more sophisticated genetic mechanisms eventually evolved.

Perhaps genes were not the absolute beginning of life's history, but rather the result of a much longer process of chemical evolution.

And this leads to one of the deepest questions in modern biology:

Did life begin when the first molecule learned how to copy itself, or did evolution begin much earlier, when chemistry first developed the ability to preserve information and reproduce patterns that helped it persist?

Answering this question could bring us closer to understanding one of the greatest transformations in the history of the universe: how ordinary chemistry eventually became biology, and how non-living matter gave rise to the extraordinary diversity of life we see today.`
    },
	  {
      title: "",
      date: "2026-12-23",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/sleep.jpg",
		   ],
      content: `I'm fascinated by a question that may sound like science fiction, but has deep roots in biology and evolutionary science:

Could Humans Eventually Evolve to Live Without Sleep?

Imagine a future in which humans no longer need to sleep. A world where people can remain awake throughout the day and night without experiencing exhaustion, losing concentration, or suffering from the physical and mental consequences of sleep deprivation.

Imagine having an additional seven or eight hours every day to learn, work, explore, create, and experience life. What if sleep, one of the most fundamental biological needs of humanity, eventually became unnecessary?

Although this idea may seem far beyond our current scientific capabilities, it raises an important question: Is sleep an unavoidable biological requirement, or could evolution eventually change the way the human body and brain function?

1. Why Do Humans Need Sleep in the First Place?

Sleep is much more than a period of inactivity. It is a complex biological process during which the brain and body perform essential functions that maintain physical and mental health.

While we sleep, the brain processes information collected throughout the day, strengthens memories, and supports learning. Sleep also contributes to hormonal regulation, immune system function, tissue repair, and metabolic balance.

One particularly interesting process involves the glymphatic system, a network that helps remove certain metabolic waste products from brain tissue. Research suggests that this system plays an important role in maintaining the brain's internal environment.

In other words, sleep is not simply time when the body stops working. It is a period during which several essential biological processes take place.

This makes eliminating sleep an enormous scientific challenge. To live without it, the human body would somehow need to perform these functions without relying on the biological state we currently call sleep.

2. Do Any Animals Naturally Need Much Less Sleep Than Humans?

When scientists study the animal kingdom, they discover that sleep is remarkably diverse.

Some marine mammals, particularly dolphins, have developed an extraordinary adaptation known as unihemispheric slow-wave sleep. This allows one half of the brain to remain relatively alert while the other half enters a sleep state.

This adaptation helps dolphins maintain essential activities, including surfacing to breathe, while still obtaining necessary rest.

Some birds can also sleep with one hemisphere of the brain at a time, particularly when they need to remain alert to potential threats.

Other animals can dramatically alter their sleeping patterns depending on environmental conditions, migration, food availability, and survival demands.

These examples demonstrate that evolution can produce very different sleep strategies.

However, there is an important distinction: these animals have not necessarily eliminated sleep. Instead, they have evolved alternative ways of organizing it.

Their biology raises an interesting possibility: Could humans eventually develop a similarly efficient biological system?

3. Could Human Evolution Reduce Our Need for Sleep?

From an evolutionary perspective, biological characteristics are not necessarily permanent. Genetic variations can emerge, and if certain variations provide a survival or reproductive advantage, they may become more common over generations.

Interestingly, humans already demonstrate genetic differences that influence sleep duration.

Researchers have identified rare genetic variants associated with a phenomenon known as Natural Short Sleep, in which certain individuals naturally function well with considerably less sleep than the average person.

Some studies have investigated genes such as DEC2, also known as BHLHE41, and ADRB1, which have been associated with naturally short sleep patterns.

These findings are particularly interesting because they suggest that the amount of sleep a person needs is influenced, at least partly, by genetics.

However, naturally short sleepers are rare. Their condition should not be confused with deliberately restricting sleep or training oneself to function on very few hours.

This leads to an important evolutionary question:

Could future generations gradually develop genetic adaptations that allow the brain and body to perform essential restorative processes more efficiently, reducing the amount of sleep required?

In theory, biological evolution could modify sleep-related characteristics. However, there is currently no evidence that humans are evolving toward complete sleep elimination.

4. What If the Brain Could Perform Sleep Functions While We Are Awake?

Perhaps one of the most fascinating possibilities is not eliminating the biological functions of sleep, but finding a way to perform them without entering a traditional sleep state.

Consider this: If sleep helps consolidate memories, regulate neural activity, maintain cellular health, and support metabolic processes, could future scientific discoveries allow these functions to occur during wakefulness?

Advances in neuroscience, genetics, molecular biology, and biotechnology may eventually help researchers understand how to improve the efficiency of these processes.

For example, future technologies might make it possible to improve the quality of sleep, reduce the time needed to obtain its benefits, or develop medical approaches that support specific restorative processes.

However, this is considerably more complicated than simply keeping the brain awake.

Sleep involves multiple interconnected biological systems, including neural networks, hormones, metabolism, and immune regulation. Scientists still do not fully understand every function of sleep or why certain processes are so closely associated with particular sleep stages.

Therefore, replacing sleep entirely would require a much deeper understanding of human biology than we currently possess.

5. What Would Happen If Humans Completely Stopped Needing Sleep?

Let's imagine that, thousands or millions of years from now, humans develop the biological ability to function without sleeping.

The consequences could be extraordinary.

An average person currently spends approximately one-third of their life sleeping. If that requirement disappeared, human beings could gain an enormous amount of additional waking time throughout their lifetimes.

Education could change dramatically. People might have more time to acquire knowledge, develop new skills, and explore scientific questions.

The global economy could also transform. Work schedules, transportation systems, manufacturing, and social activities might operate under entirely different structures.

Scientific research could benefit from longer periods of continuous human activity, while space exploration might become easier in certain situations where maintaining alertness is important.

But would having more waking hours necessarily make humanity happier or more productive?

Not necessarily.

More available time does not automatically translate into a better quality of life. Human beings would still need emotional balance, social interaction, physical activity, and periods of relaxation.

Even in a world without biological sleep requirements, society would need to rethink how people organize their lives.

6. Why Is Eliminating Sleep So Difficult?

The biggest obstacle is that sleep is not a single biological function that can simply be switched off.

It is a complex physiological state involving several systems that interact with one another.

Chronic sleep deprivation is associated with impaired attention, memory difficulties, mood disturbances, weakened immune function, metabolic disruption, and increased risks of several health conditions.

Severe sleep deprivation can also produce significant neurological and cognitive disturbances.

This suggests that the human body depends on sleep in ways that cannot currently be replaced by simply remaining awake for longer periods.

Even if future technology allows us to reduce sleep duration, maintaining all the biological benefits of sleep would remain a major challenge.

It is also important to understand that evolution does not necessarily produce organisms that are more efficient in every possible way. Evolution favors adaptations that improve reproductive success and survival under particular environmental conditions.

There is no guarantee that eliminating sleep would provide enough evolutionary advantage to make such a transformation possible.

7. Could Technology Achieve What Evolution Cannot?

Another interesting possibility is that humans may not need to wait for natural evolution.

Future developments in biotechnology, neuroscience, artificial intelligence, and genetic research could potentially help scientists understand and modify certain biological processes associated with sleep.

Brain-computer interfaces, advanced neurological treatments, and discoveries in cellular biology may eventually provide new ways to study the relationship between consciousness, restoration, and sleep.

However, these technologies remain far from demonstrating that humans can safely eliminate their need for sleep.

The more realistic scientific possibility is that future medicine may help people sleep more efficiently, treat sleep disorders more effectively, and better understand the biological mechanisms that determine individual sleep requirements.

Complete elimination remains speculative.

The Final Question: Is a Sleepless Human the Next Stage of Evolution?

Sleep has accompanied life throughout much of its evolutionary history, appearing in remarkably different forms across the animal kingdom.

It is deeply connected to the functioning of the brain and body, and its importance extends far beyond simply recovering from physical exhaustion.

Perhaps humans will eventually evolve to need fewer hours of sleep. Perhaps future scientific discoveries will allow us to reproduce some of the restorative functions of sleep through entirely different biological mechanisms.

But the idea of a human being who never needs to sleep remains unsupported by current scientific evidence.

And perhaps the most interesting question is not whether we can eliminate sleep, but whether we will eventually understand it well enough to fundamentally change the way our bodies use it.

Could the next major step in human evolution be the ability to remain awake indefinitely without sacrificing our health, intelligence, or mental stability?

For now, this remains an intriguing scientific possibility rather than an established evolutionary destination.`
    },
	   {
      title: "",
      date: "2026-10-28",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/Senses.jpg",
		   ],
      content: `# The Five Senses in the Human Body: A Scientific Study of Sensory Reception and Neural Processing

The five senses (The Five Senses) are fundamental physiological systems that enable humans to receive information from their surrounding environment, process it, and respond to it. These systems rely on specialized sensory receptors (Sensory Receptors) that respond to specific stimuli and convert them into neural signals through a process known as sensory transduction (Sensory Transduction).

These signals travel through sensory neural pathways (Sensory Neural Pathways) to the central nervous system (Central Nervous System), where the information is processed and interpreted to produce sensory perception (Sensory Perception).

## First: The Sense of Sight (Vision)

The sense of sight specializes in receiving light and processing visual information, such as colors, shapes, sizes, distances, and movement.

The physiological mechanism of vision:

1. Light enters the eye through the cornea (Cornea), which contributes to the refraction of light rays.
2. Light passes through the pupil (Pupil), whose size is regulated by the iris (Iris) to control the amount of light entering the eye.
3. The crystalline lens (Crystalline Lens) focuses light onto the retina (Retina) through a process known as accommodation (Accommodation).
4. Photoreceptors (Photoreceptors) receive light and convert it into electrical signals through a process known as phototransduction (Phototransduction).

The retina contains two main types of photoreceptors:

- Rods (Rods): Responsible for vision under low-light conditions and characterized by their high sensitivity to light.
- Cones (Cones): Contribute to color discrimination and fine detail perception and function more efficiently under well-lit conditions.

The information travels through the optic nerve (Optic Nerve) to the visual cortex (Visual Cortex) in the occipital lobe (Occipital Lobe), where the signals required to form visual images are processed.

The optical properties of instruments, such as the light microscope (Light Microscope), help magnify specimens and reveal fine details that cannot be distinguished by the naked eye. In this case, the visual system receives the light forming the magnified image, and the brain processes and interprets the resulting visual information.

## Second: The Sense of Hearing (Hearing)

The sense of hearing enables humans to detect sound waves and analyze their characteristics, such as frequency (Frequency) and intensity (Intensity), helping them distinguish speech, music, and surrounding sounds.

The physiological mechanism of hearing:

1. The external ear collects sound waves and directs them toward the tympanic membrane (Tympanic Membrane).
2. The tympanic membrane vibrates in response to sound waves.
3. The vibrations travel through the auditory ossicles (Auditory Ossicles): the malleus (Malleus), incus (Incus), and stapes (Stapes).
4. The vibrations reach the cochlea (Cochlea) in the inner ear.
5. Fluid movement inside the cochlea stimulates the hair cells (Hair Cells) located in the organ of Corti (Organ of Corti), converting mechanical vibrations into neural signals.

The signals travel through the cochlear nerve (Cochlear Nerve) to the auditory pathways in the brainstem and then to the auditory cortex (Auditory Cortex) in the temporal lobe (Temporal Lobe), where auditory information is processed.

This mechanism enables humans to distinguish between different sounds, including speech and musical melodies. For example, when hearing a birthday song, the brain analyzes the frequencies, rhythm, and temporal sequence of sounds, using auditory memory (Auditory Memory) to recognize the familiar melody.

## Third: The Sense of Smell (Olfaction)

The sense of smell depends on detecting volatile chemical molecules in the air and is therefore classified as a chemical reception system (Chemoreception).

The physiological mechanism of smell:

1. Odor molecules enter the nasal cavity and reach the olfactory epithelium (Olfactory Epithelium).
2. The molecules bind to specialized olfactory receptors (Olfactory Receptors) on olfactory sensory neurons.
3. The binding of molecules to receptors activates intracellular signaling pathways and changes the cells' electrical activity.
4. Neural signals travel to the olfactory bulb (Olfactory Bulb).
5. The information is transmitted to brain regions responsible for analyzing and identifying odors.

The sense of smell is connected to brain regions involved in memory and emotions, which explains why certain odors can evoke previous memories or trigger particular feelings.

The ability to distinguish between odors depends on the chemical composition of the molecules and the pattern of activation of olfactory receptors. For example, when smelling a perfume, volatile molecules interact with the appropriate receptors, producing a pattern of neural signals that the brain analyzes to identify the scent. Perception may also be affected by olfactory adaptation (Olfactory Adaptation), which refers to a decrease in sensitivity to a continuous odor over time.

## Fourth: The Sense of Taste (Gustation)

The sense of taste is a chemical reception system that enables humans to recognize the basic tastes of food through specialized receptors located within taste buds (Taste Buds). These are distributed across different regions of the mouth, particularly within the lingual papillae (Lingual Papillae).

The physiological mechanism of taste:

1. Chemical substances in food dissolve in saliva (Saliva).
2. These substances interact with taste receptors or ion channels in taste receptor cells (Taste Receptor Cells).
3. These interactions produce electrical changes within the cells, activating sensory nerve fibers.
4. Signals travel through cranial nerves, including the facial nerve (Facial Nerve), glossopharyngeal nerve (Glossopharyngeal Nerve), and vagus nerve (Vagus Nerve).
5. The information reaches the nucleus of the solitary tract (Nucleus of the Solitary Tract) in the brainstem and then brain regions involved in taste perception.

Humans can distinguish five basic tastes:

- Sweet (Sweet): Commonly associated with the detection of sugars and certain other compounds.
- Salty (Salty): Associated with the response of taste cells to salt ions, including sodium ions.
- Sour (Sour): Associated with the detection of acidity, in which hydrogen ions play an essential role.
- Bitter (Bitter): Detected by a family of receptors known as TAS2Rs.
- Umami (Umami): Particularly associated with glutamate and certain amino acids, and described as a savory or rich taste.

It is important to distinguish between taste (Gustation) and flavor (Flavor), as flavor results from the integration of taste, smell, and the perception of food texture and temperature.

When eating a meal at a restaurant, information from taste buds, olfactory receptors, and somatosensory receptors works together to create an integrated perception of flavor. This integration helps distinguish the characteristics of the meal, while previous experiences and sensory expectations may influence its evaluation.

## Fifth: The Sense of Touch (Touch) and Somatosensation (Somatosensation)

Somatosensation refers to a group of sensations that includes touch, pressure, vibration, heat, cold, pain, and proprioception.

The epidermis, dermis, and deeper tissues contain specialized sensory receptors that differ in structure and function according to the type of stimulus they detect.

The main sensory receptors associated with touch:

- Meissner corpuscles (Meissner Corpuscles): Contribute to the detection of light touch and rapid changes in contact.
- Pacinian corpuscles (Pacinian Corpuscles): Respond to high-frequency vibrations and changing pressure.
- Merkel discs (Merkel Discs): Help detect sustained pressure and fine details of surface texture.
- Ruffini endings (Ruffini Endings): Are associated with the sensation of tissue stretching in the skin.
- Nociceptors (Nociceptors): Respond to stimuli that may cause tissue damage.
- Thermoreceptors (Thermoreceptors): Respond to changes in temperature.

Information generated by receptor activation travels through sensory nerve fibers to the spinal cord (Spinal Cord) and brain, where it is processed through specialized neural pathways. The somatosensory cortex (Somatosensory Cortex) contributes to identifying the location, nature, and intensity of a stimulus.

Proprioception (Proprioception), which relies on receptors in muscles, tendons, and joints, also contributes to determining limb position and movement and regulating the force used when holding objects.

When holding a handmade object, mechanoreceptors receive information about its surface texture, shape, and the pressure applied by the fingers. The brain integrates this information with proprioceptive signals to coordinate finger movements and control grip strength, a process associated with fine motor control (Fine Motor Control).

## How Do the Five Senses Integrate at the Neural Level?

The five senses do not function entirely independently. Instead, the brain integrates information from different sensory systems through a process known as multisensory integration (Multisensory Integration).

Some situations may rely primarily on one sense, while others require the integration of several types of sensory information. This integration helps create a more accurate perception of the surrounding environment and allows stimuli to be associated with memory, attention, and previous experiences.

These processes involve multiple brain regions, including specialized sensory cortices and association cortices (Association Cortices), which integrate sensory information and contribute to its interpretation.

## Does the Human Body Have Only Five Senses?

Scientifically, the classification of the senses into five traditional categories is an educational simplification. Humans possess additional sensory systems, including:

- Proprioception (Proprioception): Enables awareness of limb position and movement without the need to look at them.
- The Vestibular System (Vestibular System): Contributes to balance, the perception of head movement, and the stabilization of vision during movement.
- Interoception (Interoception): Helps monitor the body's internal state, such as stomach distension and certain cardiac and respiratory changes.
- Nociception (Nociception): Enables the nervous system to detect stimuli that may damage tissues, while distinguishing the detection of a stimulus from the conscious experience of pain.

## Scientific Conclusion

The senses rely on an integrated system that includes sensory receptors (Sensory Receptors), sensory transduction (Sensory Transduction), afferent neural pathways (Afferent Neural Pathways), central processing (Central Processing), and ultimately sensory perception (Sensory Perception).

Through these mechanisms, the human body converts light, sound waves, chemical molecules, pressure, and temperature into neural signals that can be processed and interpreted. The integration of these systems with memory, experience, and motor control enables humans to explore and interact with their surrounding environment accurately and efficiently.

Understanding these processes provides an important foundation for studying neuroscience (Neuroscience), physiology (Physiology), human anatomy (Human Anatomy), and the biological mechanisms underlying human perception.`
    },
	   {
      title: "Different POVs Don't Make You Right — Devil May Cry",
      date: "2026-10-21",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/twins1.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/twins2.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/twins3.jpg"
		   ],
      content: `Before we ask who is right in Devil May Cry, I think we need to understand both sides of the story.

Dante — The Human World's Side

Dante lives on Earth, in the human world. He works alongside Lady, who is connected to DARKCOM, the human government's anti-demon organization. His goal is to protect humanity from demons and stop them from conquering Earth.

But Dante's story is more complicated than that.

He and his twin brother Vergil were born to Eva, a human, and Sparda, a powerful demon. When they were children, demons attacked their home, and their mother died. Dante believed that Vergil had died as well.

Despite being half-demon himself, Dante grew up in the human world. He came to care about humanity, and when he discovered that Vergil was still alive and serving Mundus, the demon king, he wanted to stop the war and save his brother.

From Dante's perspective, he's fighting to protect innocent people and bring his brother back from the enemy's side.

And honestly, it's easy to understand why we would side with him.

But now let's look at the other side.

Vergil — The Demon World's Side

Vergil lives in Makai, the demon realm. He initially serves Mundus as one of his most powerful warriors.

But unlike Dante, Vergil's childhood took a completely different turn.

During the attack on their home, Vergil saw Dante and their mother fleeing and mistakenly believed that Eva had abandoned him. He was captured, tortured, and left traumatized.

Eventually, Mundus freed him and trained him, presenting himself as Vergil's savior.

Imagine being a child who believes his own mother abandoned him, losing his family, suffering at the hands of others, and then being rescued by someone who gives you strength, purpose, and a place to belong.

Of course, Vergil would develop complicated feelings about humanity.

He grew up in Makai, came to see it as his home, and believed that humans were attacking and killing demons simply because they were demons. Mundus used his suffering to cultivate his loyalty, convince him that humanity would never accept him, and turn his pain into a desire for revenge.

From Vergil's perspective, he's protecting his home and the people who accepted him when he had nobody else.

And here's where things get interesting.

So, who's right?

Naturally, as viewers, most of us are going to side with Dante.

He's the main character. We follow his journey, understand his motivations, and see the world largely through his eyes.

But what if the show had been told from Vergil's perspective instead?

What if Vergil had been the main character, and Dante was the twin brother who abandoned him? What if we followed Vergil's suffering, watched him grow up in Makai, and saw humans constantly attacking the people he considered his family?

Would we still be so quick to call Dante the good guy and Vergil the bad guy?

I don't think the answer would be the same.

And that's exactly the problem with judging a conflict from only one perspective.

But we still haven't answered the original question.

Who's actually right?

My answer is: neither of them.

Just because two sides are enemies doesn't mean one of them has to be right.

Look at the humans.

The human side uses Dante to fight its war. It convinces him that if he doesn't stop the demons, humanity itself will be destroyed. It gives him a reason to keep fighting and makes him believe that defeating the demons is the only way to save his brother.

But the humans aren't innocent either.

They kill innocent demons, treat an entire race as a threat, and show little regard for the lives of those caught on their side of the conflict. Even their allies can become disposable when they are no longer useful.

Now look at the demons.

They do the exact same thing.

Innocent humans are killed and eaten, while weaker demons can be killed by those who hold power over them. The demon side isn't some innocent population simply defending itself. It has its own cruelty, hierarchy, and willingness to sacrifice others.

And both sides use the twins.

The humans use Dante's love for humanity and his desire to save Vergil to make him fight.

Mundus uses Vergil's trauma, his need for belonging, and his desire for revenge to turn him against humanity.

Both brothers have been shaped by their experiences, and both have been manipulated into believing that fighting the other side is the right thing to do.

But here's what bothers me most.

Both sides take the actions of individuals and use them to justify hatred toward an entire race.

A human kills a demon? That becomes proof that humans are enemies of demons.

A demon kills a human? That becomes proof that demons are monsters who must be destroyed.

And instead of questioning the cycle, both sides use these incidents to justify doing more of the same.

Sound familiar?

The same cycle of hatred, the same justifications, the same propaganda. Each side points at the other side's crimes while conveniently ignoring its own.

And the people caught in the middle are the ones who suffer.

It's almost like a déjà vu from the real world. 

Dante sees Vergil as someone who needs saving, but he doesn't fully understand the world that shaped his brother.

Vergil sees Dante as someone who doesn't understand his suffering, but he doesn't fully understand the experiences that shaped Dante either.

They're twin brothers who lost the same mother, yet grew up in different worlds and came to completely different conclusions about humanity.

Neither brother is entirely innocent, but neither is simply evil for choosing the side they did. Their choices matter, but so do the people and circumstances that shaped those choices.

And that's why I don't think this is simply a story about humans being good and demons being evil, or the other way around.

It's a story about how two sides can both believe they're fighting for something right while committing terrible things in the process.

So, no. I don't think either side is right.

And I don't think choosing one side automatically makes you right, either.

Understanding why someone fights is not the same as justifying what they do.

You can understand Dante's desire to protect humanity without excusing everything the humans do.

You can understand Vergil's pain and desire to protect his home without excusing the suffering he causes.

Because at the end of the day, having a reason for your actions doesn't automatically make those actions right.

And just because your enemy is guilty doesn't mean you're innocent.

Sometimes, both sides are so convinced that they're the heroes of their own stories that they stop questioning whether they've become the very thing they're fighting against.`
    },
	  {
      title: "",
      date: "2026-10-11",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/gold.jpg",
		   ],
      content: `مقدمة
يُعد الذهب (Au) من أكثر المعادن شهرة وقيمة، ليس فقط بسبب خصائصه الفيزيائية ومقاومته للتآكل، وإنما أيضًا بسبب سلوكه الكيميائي المميز. فالذهب الفلزي يتمتع بدرجة عالية من الاستقرار، ولذلك لا يتفاعل بسهولة مع كثير من المواد الموجودة في البيئة الطبيعية. وهذه الخاصية، التي تمنحه مقاومة عالية للتآكل والأكسدة، تجعل تحويل الذهب من حالته الفلزية إلى صورة يمكن فصلها واستخلاصها كيميائيًا تحديًا مهمًا في مجال استخلاص المعادن.
ومن بين التقنيات المستخدمة لهذا الغرض عملية السياندة (Gold Cyanidation)، وهي عملية هيدروميتالورجية تعتمد على نقل الذهب من الحالة الصلبة إلى المحلول المائي من خلال تفاعلات كيميائية تجمع بين الأكسدة وتكوين المعقدات. ويؤدي أيون السيانيد CN^-دورًا أساسيًا في هذه العملية من خلال ارتباطه بالذهب وتكوين معقد مائي مستقر هو ثنائي سيانيد الذهب(I):
[Au(CN)_2 ]^-

ولا تكمن أهمية السيانيد في مجرد قدرته على التفاعل مع الذهب، بل في مجموعة من الخصائص الكيميائية المترابطة، تشمل تكوين معقد مستقر وقابل للذوبان، والتأثير في كيمياء الذهب الكهروكيميائية. ولذلك فإن فهم السياندة يتطلب النظر إليها من أكثر من زاوية، تشمل الكيمياء التناسقية، والأكسدة والاختزال، والكيمياء الكهروكيميائية، والديناميكا الحرارية.
في هذا المقال، سنبدأ من خصائص الذهب والسيانيد الأساسية، ثم ننتقل إلى عملية السياندة، قبل التعمق في التفاعل الكيميائي وتكوين معقد [Au(CN)_2 ]^-، وأسباب استقراره، ودور الأكسجين، وصولًا إلى تفسير الرابطة بين الذهب والسيانيد والآلية الكهروكيميائية للعملية.


الذهب وخصائصه الكيميائية
الذهب عنصر كيميائي رمزه Au وعدده الذري 79، وينتمي إلى مجموعة الفلزات الانتقالية. ويتميز بلونه الأصفر اللامع وبقدرته العالية على مقاومة التآكل والأكسدة مقارنةً بالعديد من الفلزات الأخرى. ولهذا السبب يُصنّف الذهب ضمن المعادن النبيلة (Noble Metals)، وهي معادن تتميز عمومًا بانخفاض قابليتها للتفاعل الكيميائي في الظروف المعتادة.
من أهم الخصائص التي تهمنا عند دراسة استخلاص الذهب هي استقراره الكيميائي في حالته الفلزية. فالذهب الموجود كفلز يكون في حالة أكسدة صفرية:
Au^0

وهذه الحالة مستقرة نسبيًا، ولذلك لا يتحول الذهب بسهولة إلى أنواع أيونية ذائبة في الماء. وهذا يفسر، من الناحية الكيميائية، لماذا لا يكفي مجرد وضع الذهب في محلول مائي لفصله أو إذابته.
ومع ذلك، يستطيع الذهب تكوين مركبات في حالات أكسدة مختلفة، ومن أهمها في كيمياء السياندة حالة الذهب الأحادي Au(I). وهنا تظهر نقطة أساسية في فهم عملية الاستخلاص: لكي ينتقل الذهب من الحالة الفلزية المستقرة Au^0إلى محلول مائي، يجب أن يخضع لعملية أكسدة، ثم يتم تثبيت النوع المؤكسد الناتج في صورة كيميائية مستقرة وقابلة للذوبان.
وهذا يقود مباشرةً إلى دور السيانيد؛ إذ إن تكوين معقد الذهب مع السيانيد، وخصوصًا:
[Au(CN)_2 ]^-

يمثل جزءًا أساسيًا من الكيمياء التي تسمح بإبقاء الذهب في المحلول بعد أكسدته.
وبالتالي، فإن خاصية الذهب التي تبدو في البداية عائقًا أمام استخلاصه — وهي استقراره ومقاومته للتفاعل — هي نفسها التي تجعل فهم كيمياء الأكسدة وتكوين المعقدات ضروريًا لفهم عملية السياندة.



السيانيد (CN⁻) والكيمياء التناسقية
السيانيد هو أيون يتكون من ذرة كربون وذرة نيتروجين، وصيغته الكيميائية:
CN^-

وهو من الأنواع الكيميائية المهمة في الكيمياء التناسقية (Coordination Chemistry)، إذ يستطيع الارتباط بأيونات الفلزات وتكوين ما يُعرف بالمعقدات التناسقية (Coordination Complexes).
في حالة استخلاص الذهب، لا ينبغي النظر إلى السيانيد على أنه مجرد مادة تساعد على إذابة الذهب؛ بل إن دوره الكيميائي الأساسي يرتبط بكونه ربيطة (Ligand). فالربيطة هي نوع كيميائي يمتلك أزواجًا إلكترونية يمكنه منحها إلى الفلز لتكوين رابطة تناسقية.
عندما يتفاعل السيانيد مع الذهب في حالته المؤكسدة، يمكن أن تتكون معقدات مستقرة، ومن أهمها معقد ثنائي سيانيد الذهب(I):
[Au(CN)_2 ]^-

ويُعد تكوين هذا المعقد نقطة محورية في عملية السياندة، لأن الذهب لا يبقى حينها في صورة أيون حر بسيط، بل يصبح جزءًا من نوع كيميائي معقد ومستقر في الوسط المائي.
يمكن تبسيط الفكرة إلى:
Au(I)+2CN^-⇌[Au(CN)_2 ]^-

وهنا تظهر أهمية ثابت التكوين (Formation Constant, K_f)؛ فهو يصف ميل التفاعل إلى تكوين المعقد مقارنةً ببقاء مكوناته منفصلة. وكلما كان ثابت التكوين كبيرًا، دل ذلك على أن الاتزان يميل بقوة نحو تكوين المعقد في الظروف التي ينطبق عليها الثابت.
ومن هذه النقطة تبدأ العلاقة بين الكيمياء التناسقية والديناميكا الحرارية والكيمياء الكهروكيميائية في عملية السياندة: فتكوين المعقد لا يغيّر فقط الصورة الكيميائية للذهب، بل يؤثر أيضًا في تركيز الأنواع المختلفة للذهب وفي السلوك الكهروكيميائي للنظام.
ومن المهم أيضًا أن السيانيد ليس مادة ترتبط بالذهب وحده؛ إذ يمكنه تكوين معقدات مع فلزات أخرى أيضًا. لذلك فإن كيمياء السياندة لا تقوم على فكرة أن السيانيد "يتفاعل مع الذهب فقط"، وإنما على الخصائص المميزة للمعقدات التي تتكون في النظام وظروف التفاعل.


طرق استخلاص الذهب
يمكن استخلاص الذهب من الخامات بطرق مختلفة، ويعتمد اختيار الطريقة على طبيعة الخام، وحجم حبيبات الذهب، والمعادن المصاحبة له، ومدى ارتباط الذهب بالمعادن أو المركبات الأخرى داخل الخام.
وبصورة عامة، يمكن تقسيم طرق استخلاص الذهب إلى عدة اتجاهات رئيسية:
4.1 الطرق الفيزيائية
تهدف هذه الطرق إلى فصل الذهب اعتمادًا على خصائص فيزيائية تختلف عن خصائص مكونات الخام الأخرى، مثل الكثافة وحجم الجسيمات. وتكون مناسبة خصوصًا عندما يوجد الذهب في صورة حبيبات حرة يمكن تحريرها وفصلها عن المادة المحيطة.
4.2 الطرق الحرارية والمعدنية
تعتمد بعض عمليات استخلاص المعادن على المعالجة الحرارية والتفاعلات المعدنية لتحويل مكونات الخام وفصل المعدن المطلوب. وقد تدخل هذه العمليات ضمن تقنيات استخلاص ومعالجة الخامات المعدنية المختلفة.
4.3 الطرق الهيدروميتالورجية (Hydrometallurgy)
في هذه الطرق يُنقل المعدن من الطور الصلب إلى محلول مائي من خلال تفاعلات كيميائية، ثم يمكن فصل المعدن من المحلول في مراحل لاحقة.
وهنا تظهر أهمية السياندة (Cyanidation)، فهي من عمليات استخلاص الذهب الهيدروميتالورجية؛ إذ تعتمد على تحويل الذهب الموجود في الخام إلى نوع كيميائي ذائب في الوسط المائي، بدل محاولة فصل الذهب كجسيمات صلبة فقط.
وبالتالي، فإن الفرق الأساسي الذي يهمنا في هذا المقال هو أن السياندة لا تعتمد على مجرد فصل الذهب الموجود أصلًا كجسيمات، وإنما تستفيد من كيمياء الذهب في المحلول. وهذا يقودنا إلى السؤال الأساسي في المقال:
كيف يستطيع السيانيد تحويل الذهب الفلزي المستقر إلى صورة ذائبة يمكن فصلها من الخام؟
للإجابة عن ذلك، نحتاج أولًا إلى النظر إلى عملية السياندة نفسها وما يحدث للذهب أثناءها.

ما هي عملية السياندة؟
السياندة (Gold Cyanidation) هي عملية هيدروميتالورجية يُستخدم فيها السيانيد لاستخلاص الذهب من الخامات عبر تحويل الذهب من صورته الصلبة إلى نوع كيميائي ذائب في الوسط المائي.
الفكرة الأساسية ليست أن السيانيد "يذيب" الذهب بصورة مباشرة، وإنما تحدث مجموعة من التفاعلات المترابطة. فالذهب الفلزي يوجد أساسًا في حالة الأكسدة:
Au^0

ويجب أن يتأكسد لكي ينتقل إلى حالة يمكنها تكوين معقد ذائب. وفي الوقت نفسه، يرتبط الذهب المؤكسد بأيونات السيانيد:
Au(I)+2CN^-⇌[Au(CN)_2 ]^-

وبذلك يصبح الذهب موجودًا في المحلول على صورة معقد ثنائي سيانيد الذهب(I) بدلًا من بقائه كذهب فلزي صلب.
يمكن تمثيل التفاعل الكلي للسياندة بصورة مبسطة بالمعادلة:
4Au+8CN^-+O_2+2H_2 O→4[Au(CN)_2 ]^-+4OH^-

وتوضح هذه المعادلة نقطة مهمة جدًا: الأكسجين والسيانيد يؤديان دورين مختلفين ومتكاملين. فالأكسجين يرتبط بالجانب الاختزالي من العملية، بينما يساعد السيانيد على تثبيت الذهب في صورة معقد ذائب.
لذلك يمكن النظر إلى السياندة على أنها سلسلة مترابطة:
Au^0→"أكسدة الذهب"→Au(I)→[Au(CN)_2 ]^-

وهذه السلسلة تمثل نموذجًا كيميائيًا مبسطًا لفهم العملية، وليس وصفًا حرفيًا لكل خطوة تحدث على سطح الذهب. فالآلية السطحية الفعلية أكثر تعقيدًا وتتضمن تفاعلات كهروكيميائية وامتزاز أنواع كيميائية على سطح الذهب.
وبمجرد انتقال الذهب إلى المحلول في صورة معقد مستقر، يصبح من الممكن التعامل معه ضمن مراحل استخلاص وفصل لاحقة. وهنا تظهر أهمية السؤال التالي: لماذا يستطيع السيانيد تحديدًا تكوين هذا المعقد المستقر مع الذهب؟



ماذا يحدث للذهب كيميائيًا أثناء السياندة؟
لفهم عملية السياندة بصورة أعمق، يجب التمييز بين الأكسدة وتكوين المعقد. فالسيانيد لا يقوم وحده بتحويل الذهب الفلزي إلى ذهب ذائب، وإنما تحدث عملية مترابطة تشترك فيها الأكسدة والاختزال والكيمياء التناسقية.
6.1  أكسدة الذهب
يبدأ الذهب في حالته الفلزية:
Au^0

ولكي يدخل في المحلول، يجب أن يفقد إلكترونات ويتحول إلى حالة أكسدة أعلى. ويمكن تمثيل ذلك بصورة مبسطة:
Au^0→Au^++e^-

وهذه خطوة أكسدة؛ لأن الذهب فقد إلكترونًا.
لكن وجود Au^+بصورة حرة في المحلول ليس هو الصورة النهائية المهمة في السياندة.
6.2  ارتباط السيانيد بالذهب
بمجرد تكوّن النوع المؤكسد المناسب، يستطيع السيانيد الارتباط بالذهب وتكوين المعقد:
Au^++2CN^-⇌[Au(CN)_2 ]^-

وهنا يؤدي CN^-دور الربيطة (Ligand) التي تثبت الذهب داخل معقد مستقر.
وبذلك يمكن تصور العملية بصورة مبسطة:
Au^0→Au^+→[Au(CN)_2 ]^-

6.3  دور الأكسجين
لكي تفقد ذرات الذهب الإلكترونات، يجب أن توجد عملية أخرى تستقبل هذه الإلكترونات. وهنا يأتي دور الأكسجين.
يمكن تمثيل اختزال الأكسجين بصورة إجمالية مبسطة:
O_2+2H_2 O+4e^-→4OH^-

وبدمج عمليات الأكسدة والاختزال مع تكوين معقد الذهب نحصل على المعادلة الكلية:
4Au+8CN^-+O_2+2H_2 O→4[Au(CN)_2 ]^-+4OH^-

إذن، يمكن تلخيص الأدوار كالتالي:
	الذهب: يتأكسد ويفقد الإلكترونات. 
	الأكسجين: يشارك في استقبال الإلكترونات عبر تفاعل الاختزال. 
	السيانيد: يرتبط بالذهب المؤكسد ويثبته في صورة معقد ذائب. 
	الماء: يدخل في التوازن الكلي للتفاعل. 
وهذه النقطة مهمة لأن عبارة "السيانيد يذيب الذهب" هي تبسيط شديد؛ فالصورة الكيميائية الأدق هي أن أكسدة الذهب وتكوين معقد الذهب–السيانيد مرتبطان بعملية كهروكيميائية متكاملة.
وفي الأقسام التالية سننتقل إلى السؤال الأهم: ما الذي يجعل معقد [Au(CN)_2 ]^-مستقرًا إلى هذه الدرجة، ولماذا يساعد ذلك على استمرار استخلاص الذهب؟


لماذا السيانيد فعّال في استخلاص الذهب؟
بعد أن عرفنا أن السيانيد يرتبط بالذهب ويكوّن المعقد:
[Au(CN)_2 ]^-

يظهر السؤال الأهم: لماذا يُعد تكوين هذا المعقد مهمًا إلى هذه الدرجة؟
الجواب يرتبط بشكل أساسي بثبات المعقد كيميائيًا. فعند ارتباط أيونات السيانيد بالذهب(I)، لا يبقى الذهب على صورة نوع أيوني بسيط، وإنما يتحول إلى نوع تناسقي مستقر في الوسط المائي.
ويمكن وصف تكوين المعقد بالاتزان:
Au^++2CN^-⇌[Au(CN)_2 ]^-

ويُعبَّر عن ميل هذا الاتزان إلى تكوين المعقد بواسطة ثابت التكوين (Formation Constant, K_f):
K_f=[Au(CN)_2^- ]/([Au^+ ] [CN^- ]^2 )

وتشير القيمة الكبيرة جدًا لثابت تكوين معقد الذهب–السيانيد إلى ميل قوي نحو وجود الذهب في صورة المعقد بدلًا من بقائه كنوع حر.
وهنا توجد نقطة مهمة: ثابت التكوين لا يعني ببساطة أن رابطة Au–CN "قوية" فقط. فهو يصف ثبات الاتزان الكيميائي ككل، ويتأثر بعوامل مثل الروابط الكيميائية، والمذيب، والتغيرات في الإنتروبيا والإنثالبي، والأنواع الكيميائية المنافسة.
ويمكن ربط ثابت التكوين بالديناميكا الحرارية من خلال:
ΔG^∘=-RT ln⁡〖K_f 〗

فعندما يكون K_fكبيرًا، تكون ΔG^∘سالبة بدرجة كبيرة لتكوين المعقد في الظروف المرجعية المناسبة، مما يعكس أفضلية ترموديناميكية لتكوّن المعقد.
وهذا الاستقرار له نتيجة مهمة في عملية السياندة: عندما يتكوّن [Au(CN)_2 ]^-، فإن تركيز الذهب الحر في المحلول ينخفض بشدة نتيجة ارتباطه بالسيانيد. وهذا يغيّر توزيع الأنواع الكيميائية (Speciation) للذهب، وبالتالي يؤثر في السلوك الكهروكيميائي للنظام.
إذن يمكننا بناء سلسلة منطقية:
▭(K_f→"ثبات المعقد" →"تغير Speciation" →"تغير السلوك الكهروكيميائي" )



من ثبات المعقد إلى الكيمياء الكهروكيميائية
لا يتوقف تأثير السيانيد عند تكوين المعقد [Au(CN)_2 ]^-، بل يمتد إلى السلوك الكهروكيميائي للذهب. والسبب هو أن تكوين المعقد يغيّر تركيز الأنواع الكيميائية الحرة الموجودة في المحلول، وهذا ينعكس على الجهد المرتبط بتفاعل الأكسدة والاختزال.
يمكن وصف العلاقة بين الجهد الكهروكيميائي وتركيز الأنواع المتفاعلة باستخدام معادلة نرنست (Nernst Equation):
E=E^∘-RT/nF  ln⁡Q

حيث يعتمد الجهد Eعلى الجهد القياسي E^∘، ودرجة الحرارة، وعدد الإلكترونات المتبادلة، ونسبة الأنشطة أو التراكيز الداخلة في التفاعل.
في حالة الذهب، عندما يرتبط Au^+بالسيانيد ويتحول إلى:
[Au(CN)_2 ]^-

فإن تركيز الذهب الحر Au^+يصبح منخفضًا جدًا مقارنةً بالحالة التي لا يوجد فيها السيانيد. وبالتالي لا يمكن دراسة جهد الذهب بالاعتماد على تركيز الذهب الحر وحده دون أخذ توازن تكوين المعقد في الاعتبار.
وهنا تظهر فكرة الجهد الشكلي أو الشرطي (Formal/Conditional Potential)؛ أي أن الجهد الفعلي الذي يصف سلوك النظام في وسط معين يمكن أن يختلف عن الجهد القياسي المعرّف لنظام أبسط، لأن الوسط الكيميائي نفسه يغير الأنواع الموجودة فيه.
ويمكن تلخيص العلاقة التي تهمنا هنا بالشكل:
▭(K_f "  " ⟶"  Speciation  " ⟶"  " E^(∘') )
أي أن ثبات معقد الذهب–السيانيد يؤثر في توزيع أنواع الذهب، وهذا التوزيع يؤثر بدوره في الوصف الكهروكيميائي للنظام.
وهذا مهم لفهم السياندة لأن عملية إذابة الذهب ليست مجرد تفاعل كيميائي منفصل، بل ترتبط بتفاعلات أنودية وكاثودية تحدث بصورة متزامنة على سطح الذهب. فالذهب يتعرض للأكسدة، بينما تحدث عملية اختزال مقابلة، ويؤثر تكوين معقد السيانيد في استمرار هذا النظام من خلال إزالة الذهب المؤكسد من صورته الحرة وتثبيته في صورة معقد ذائب.
لذلك يمكن النظر إلى السيانيد على أنه لا يقوم فقط بالتقاط الذهب بعد أكسدته، بل إن تكوين المعقد يغير كيمياء النظام بطريقة تؤثر في التوازنات والجهود الكهروكيميائية نفسها.
وهنا نقترب من مستوى أعمق من التفسير: ما طبيعة الرابطة بين Au وCN؟ ولماذا يستطيع السيانيد تكوين معقد مستقر مع الذهب من الناحية الإلكترونية؟









طبيعة الرابطة بين الذهب والسيانيد
لفهم استقرار معقد [Au(CN)_2 ]^-بصورة أعمق، يمكن الانتقال من مستوى التفاعل الكلي إلى المستوى الإلكتروني: ماذا يحدث فعليًا عندما ترتبط ربيطة السيانيد بالذهب؟
في معقد الذهب(I)، يكون الذهب تقريبًا في التوزيع الإلكتروني:
Au(I):" " 5d^10

ويرتبط الذهب بربيطتي سيانيد، فتتكون بنية خطية تقريبًا:
CN-Au-CN

وتتضمن الرابطة بين الذهب والسيانيد أكثر من مساهمة إلكترونية واحدة. فمن أهم المساهمات التبرع الإلكتروني σ (σ-donation)، حيث تمنح ربيطة السيانيد كثافة إلكترونية من زوج إلكتروني موجود لديها إلى الذهب.
ويمكن تصور ذلك بصورة مبسطة:
CN^-→Au(I)

أي أن السيانيد يعمل كمانح للإلكترونات نحو مركز الذهب.
لكن الرابطة لا تقتصر على هذا التبرع؛ إذ يمكن أن توجد أيضًا مساهمة من نوع π back-donation، حيث يحدث تداخل إلكتروني في الاتجاه المعاكس بين المدارات المناسبة في مركز الذهب والمدارات المضادة للترابط في الربيطة.
وبالتالي يمكن تبسيط الصورة إلى:
▭("Au-CN" =σ"-donation" +π"-back-donation" )

ولا ينبغي تفسير استقرار المعقد بالاعتماد على هاتين المساهمتين وحدهما؛ فطبيعة الذهب الإلكترونية مميزة، وتدخل فيها عوامل مثل المدارات 5d، والتداخل المداري، والتأثيرات النسبية (Relativistic Effects) التي تكون أكثر أهمية في العناصر الثقيلة مثل الذهب.
وهذه التأثيرات النسبية تؤثر في طاقات المدارات وفي كيفية توزيع الإلكترونات حول الذرة، وبالتالي تؤثر في خصائص الروابط والكيمياء التناسقية للذهب.
ومن هنا يمكن فهم أن استقرار [Au(CN)_2 ]^-ليس مجرد نتيجة لعبارة عامة مثل "السيانيد يحب الذهب"، وإنما يرتبط بتفاعل إلكتروني بين مركز فلزي ثقيل ذي خصائص إلكترونية مميزة وربيطة قادرة على التبرع الإلكتروني والتفاعل مع المدارات المناسبة للذهب.
وهذا التفسير الإلكتروني يكمل ما رأيناه سابقًا:
"الترابط الإلكتروني"→"ثبات المعقد"→"Speciation"→"السلوك الكهروكيميائي"

وبذلك نكون قد انتقلنا من المستوى العام لعملية السياندة إلى المستوى الجزيئي الذي يفسر لماذا تكون رابطة الذهب–السيانيد مناسبة لتكوين المعقد المستقر.




تفسير العلاقة من خلال مفهوم HSAB
يمكن النظر إلى تكوين معقد الذهب–السيانيد أيضًا من خلال مفهوم الأحماض والقواعد الصلبة واللينة (HSAB: Hard and Soft Acids and Bases). ويُستخدم هذا المفهوم في الكيمياء التناسقية لفهم تفضيلات بعض الفلزات والربيطات عند تكوين الروابط.
وفقًا لهذا الإطار، يمكن اعتبار Au(I) من مراكز لويس اللينة نسبيًا، بينما يمتلك السيانيد خصائص تجعله ربيطة مناسبة للتفاعل مع المراكز الفلزية اللينة.
وبالتالي يمكن تمثيل الفكرة بصورة مبسطة:
Au(I)+CN^-→Au-CN

حيث يساعد توافق طبيعة مركز الذهب مع طبيعة الربيطة على تفسير ميلهما إلى تكوين معقدات مستقرة.
لكن من المهم عدم استخدام HSAB باعتباره التفسير الكامل لفعالية السيانيد في استخلاص الذهب. فهو يوفر إطارًا نوعيًا لفهم تفضيلات الارتباط، بينما يعتمد الاستقرار الفعلي للمعقد على عوامل أخرى أيضًا، منها:
	البنية الإلكترونية للذهب والسيانيد. 
	طبيعة رابطة Au–CN. 
	الاستقرار الترموديناميكي للمعقد. 
	المذيب والوسط الكيميائي. 
	التوازنات الكيميائية الموجودة في المحلول. 
	العوامل الكهروكيميائية. 
لذلك يمكن اعتبار HSAB طبقة إضافية من التفسير فوق ما ناقشناه سابقًا، وليس بديلًا عن التفسير الإلكتروني والترموديناميكي.
وهكذا تتجمع لدينا عدة مستويات لفهم معقد [Au(CN)_2 ]^-:
▭("HSAB" +"الترابط الإلكتروني" +K_f+"الديناميكا الحرارية" +"الكهروكيمياء" )

وهذه المستويات لا تشرح الشيء نفسه تمامًا، بل تكمل بعضها بعضًا في تفسير سلوك الذهب والسيانيد.











الآلية الفعلية على سطح الذهب
حتى الآن استخدمنا نموذجًا مبسطًا لفهم السياندة:
Au^0→Au^+→[Au(CN)_2 ]^-

وهذا النموذج مفيد لفهم الفكرة الأساسية، لكنه لا يصف جميع الخطوات التي تحدث فعليًا على سطح الذهب. فعند دراسة الآلية على المستوى السطحي، تصبح العملية أكثر تعقيدًا وترتبط بتفاعلات كهروكيميائية وامتزاز أنواع كيميائية مختلفة على سطح المعدن.
يحدث تفاعل أكسدة الذهب على سطحه، بينما تحدث في مناطق أخرى أو بصورة متزامنة تفاعلات اختزال، ومن أهمها اختزال الأكسجين. لذلك يمكن النظر إلى سطح الذهب باعتباره موقعًا تتفاعل فيه عمليتان مترابطتان:
"أكسدة الذهب"  ⇌ "اختزال الأكسجين"

كما يمكن أن تتكون على سطح الذهب أنواع وسيطة مرتبطة بالسيانيد أو بالأكسجين، وقد اقترحت الدراسات أنواعًا سطحية مختلفة مثل:
AuCN_((ads) )

وأنواع تحتوي على كل من السيانيد والهيدروكسيد، مثل:
Au(OH) (CN)_((ads) )

وتشير هذه الصورة إلى أن تكوين [Au(CN)_2 ]^-في المحلول ليس بالضرورة خطوة واحدة مباشرة تبدأ من ذرة ذهب منفصلة ثم تنتهي بالمعقد. بل توجد تفاعلات سطحية وانتقالات إلكترونية وامتزازات وسيطة يمكن أن تشارك في العملية.
كما أن اختزال الأكسجين نفسه قد لا يحدث بالضرورة في خطوة إلكترونية واحدة؛ فالآلية السطحية يمكن أن تتضمن عدة خطوات وسيطة، ولذلك فإن المعادلة:
O_2+2H_2 O+4e^-→4OH^-

يُفضل التعامل معها هنا باعتبارها تمثيلًا إجماليًا للتفاعل، وليس بالضرورة وصفًا لكل الخطوات المجهرية التي تحدث على السطح.
وهذا يوضح الفرق بين مستويين من الوصف:
النموذج المبسط:
Au^0→Au(I)→[Au(CN)_2 ]^-

والصورة السطحية الأكثر تعقيدًا:
"امتزاز"→"انتقال إلكترونات"→"أنواع سطحية وسيطة"→"تكوين الأنواع الذائبة"

وهذا التفريق مهم حتى لا نعطي انطباعًا بأن المعادلة الكلية للسياندة تمثل حرفيًا كل ما يحدث على المستوى الذري.




العوامل المؤثرة في عملية السياندة
لا تعتمد عملية السياندة على وجود الذهب والسيانيد فقط، بل تتأثر بمجموعة من العوامل الكيميائية والفيزيائية التي تحدد مدى سهولة انتقال الذهب إلى المحلول.
12.1 الأكسجين
للأكسجين دور أساسي في الجانب الاختزالي من العملية، إذ يستقبل الإلكترونات الناتجة عن أكسدة الذهب. لذلك فإن التفاعل الكلي للسياندة يتضمن كلًا من الذهب والسيانيد والأكسجين.
12.2 تركيز السيانيد وتكوّن المعقد
وجود السيانيد يسمح بتكوين:
[Au(CN)_2 ]^-

ويؤدي تكوين هذا المعقد المستقر إلى تغيير توزيع أنواع الذهب في المحلول، وبالتالي يؤثر في التوازنات الكيميائية والكهروكيميائية للعملية.
12.3 طبيعة الخام
لا يوجد الذهب دائمًا في صورة حبيبات حرة وسهلة الوصول إليها. فقد يكون مرتبطًا بمعادن أخرى أو محاطًا بمواد تحد من وصول المحلول إلى سطح الذهب. ولهذا تختلف قابلية الخامات للسياندة، وقد تكون بعض الخامات مقاومة للسياندة (Refractory Ores).
12.4 المعادن والتفاعلات المصاحبة
يمكن للسيانيد أن يتفاعل مع فلزات أخرى غير الذهب، ولذلك قد تؤثر مكونات الخام المصاحبة في استهلاك السيانيد وفي كيمياء المحلول. كما يمكن لبعض المعادن أو المركبات أن تتداخل مع التفاعلات السطحية أو تغير الظروف الكيميائية المحيطة بالذهب.
12.5 سطح الذهب والتخميل
بما أن التفاعل يبدأ عند سطح الذهب، فإن طبيعة السطح والأنواع الكيميائية الممتزة عليه يمكن أن تؤثر في سرعة واستمرار عملية الأكسدة. وقد يؤدي تكوّن بعض الأنواع السطحية إلى التخميل (Passivation) أو إلى إعاقة وصول المواد المتفاعلة إلى السطح.
لذلك فإن كفاءة السياندة ليست نتيجة خاصية واحدة للسيانيد، وإنما نتيجة تفاعل مجموعة من العوامل:
▭("الذهب" +〖"CN" 〗^-+O_2+"طبيعة الخام" +"كيمياء السطح" →"سلوك السياندة" )

وهذا يفسر أيضًا لماذا لا يمكن اختزال عملية السياندة إلى مجرد معادلة كيميائية واحدة؛ فالمعادلة توضح التحول الكيميائي الإجمالي، بينما تحدد خصائص الخام والسطح والوسط الكيميائي كيفية حدوث هذا التحول فعليًا.


هل السيانيد خاص بالذهب وحده؟
رغم أن الذهب يحتل مكانة أساسية في كيمياء السياندة، فإن السيانيد ليس ربيطة ترتبط بالذهب وحده. يستطيع CN^-تكوين معقدات تناسقية مستقرة مع عدد من الفلزات الأخرى، ومن بينها الفضة والنحاس والزنك وغيرها.
وهذا أمر مهم عند التعامل مع الخامات الطبيعية، لأن خام الذهب قد يحتوي على مجموعة من المعادن المصاحبة. وبالتالي فإن السيانيد الموجود في النظام قد يدخل في تفاعلات مع أكثر من عنصر، وليس مع الذهب فقط.
وفي حالة الفضة، على سبيل المثال، يمكن أن تتكون معقدات سيانيدية مستقرة، ولذلك يمكن أن تشارك الفضة في عمليات الاستخلاص التي تعتمد على السيانيد.
وهنا تظهر إحدى النقاط المهمة في فهم السياندة: العملية لا تعتمد على وجود تفاعل حصري بين الذهب والسيانيد، وإنما على مجموعة من التوازنات الكيميائية والتناسقية التي تحدث بين السيانيد ومكونات الخام المختلفة.
ومع ذلك، فإن كيمياء الذهب–السيانيد تتميز بخصائص مهمة، وعلى رأسها تكوين:
[Au(CN)_2 ]^-

وهو المعقد الذي لعب دورًا مركزيًا في تفسير كيفية انتقال الذهب من الحالة الفلزية إلى المحلول.
لذلك يمكن القول إن السيانيد ليس "مادة خاصة بالذهب" من الناحية الكيميائية، وإنما تكمن أهمية السياندة في الخصائص الكيميائية والكهروكيميائية للأنظمة التي تتكون عند تفاعل السيانيد مع الذهب ومكونات الخام الأخرى.
وهذا يقودنا إلى جانب لا يقل أهمية عن الكيمياء نفسها: ما المخاطر والاعتبارات البيئية المرتبطة باستخدام السيانيد في استخلاص المعادن؟


المخاطر والاعتبارات البيئية
على الرغم من أهمية السيانيد في استخلاص الذهب، فإن استخدامه يرتبط بمخاطر كيميائية وبيئية تستدعي التعامل معه ضمن أنظمة صارمة للإدارة والمراقبة.
يُعد السيانيد مادة شديدة السمية، ولذلك فإن وجود مركبات أو محاليل سيانيدية في عمليات التعدين يتطلب التحكم في تعرض الإنسان والبيئة لها. كما أن كيمياء السيانيد تعتمد على ظروف الوسط؛ إذ يمكن أن توجد أنواع مختلفة من السيانيد، ومن المهم التحكم في الظروف الكيميائية لتقليل مخاطر تكوّن الأنواع المتطايرة والسامة مثل سيانيد الهيدروجين (HCN).
ولا تقتصر الاعتبارات البيئية على السيانيد الموجود أثناء عملية الاستخلاص نفسها، بل تشمل أيضًا المحاليل والمخلفات الناتجة عن التعدين، وما قد يحدث للسيانيد ومركباته بعد انتهاء العملية. ولهذا تتضمن إدارة عمليات التعدين إجراءات للتعامل مع المحاليل والمخلفات، ومراقبة مستويات السيانيد، وتقليل احتمالية وصوله إلى البيئة.
وقد وُضعت مبادئ ومعايير متخصصة لإدارة استخدام السيانيد في تعدين الذهب، ومن بينها International Cyanide Management Code، الذي يركز على الإدارة الآمنة للسيانيد خلال مراحل النقل والتخزين والاستخدام والتعامل مع المخلفات.
وهنا يجب التمييز بين أمرين: فعالية السيانيد كيميائيًا وسلامة استخدامه. فكون السيانيد قادرًا على تكوين معقدات مستقرة مع الذهب لا يعني أن استخدامه خالٍ من المخاطر؛ بل إن خواصه الكيميائية نفسها تجعل إدارة المادة والتعامل مع مخلفاتها جزءًا أساسيًا من عملية التعدين.
لذلك فإن دراسة السياندة بصورة كاملة لا تتوقف عند:
Au+CN^-+O_2

وتكوين:
[Au(CN)_2 ]^-

بل تشمل أيضًا السؤال المتعلق بما يحدث للسيانيد والمركبات الناتجة عنه داخل النظام وخارجه، وكيف يمكن إدارة هذه المواد بطريقة تقلل المخاطر على العاملين والبيئة.



الخاتمة
توضح عملية السياندة أن استخلاص الذهب ليس مجرد عملية "إذابة" بسيطة، بل هو نتيجة تفاعل مجموعة من المفاهيم الكيميائية المترابطة.
فالذهب الفلزي يوجد في حالة مستقرة نسبيًا:
Au^0

ولكي ينتقل إلى المحلول، يخضع لعملية أكسدة، بينما يرتبط الذهب المؤكسد بأيونات السيانيد لتكوين المعقد المستقر:
[Au(CN)_2 ]^-

وفي الوقت نفسه، يشارك الأكسجين في التفاعل الاختزالي المقابل. ويمكن تمثيل الصورة الإجمالية بصورة مبسطة:
4Au+8CN^-+O_2+2H_2 O→4[Au(CN)_2 ]^-+4OH^-

لكن فهم السياندة بصورة كاملة يتطلب الذهاب أبعد من المعادلة الكلية؛ فتكوين معقد الذهب–السيانيد يرتبط بالكيمياء التناسقية وثابت التكوين والديناميكا الحرارية، كما يؤثر في توزيع الأنواع الكيميائية والسلوك الكهروكيميائي للذهب.
وعلى المستوى الإلكتروني، تساعد طبيعة رابطة Au–CN والتفاعلات بين المدارات على تفسير استقرار المعقد، بينما يقدم مفهوم HSAB إطارًا إضافيًا لفهم توافق الذهب(I) مع السيانيد. أما على سطح الذهب نفسه، فإن العملية أكثر تعقيدًا، إذ تتضمن تفاعلات سطحية وامتزازًا وانتقالات إلكترونية وتفاعلات اختزال للأكسجين.
وبذلك يمكن تلخيص الفكرة المركزية للمقال في السلسلة التالية:
▭(Au^0→"الأكسدة" →Au(I)→"التناسق مع " CN^-→[Au(CN)_2 ]^- )

ومن هنا تظهر خصوصية السياندة: فهي تجمع بين الأكسدة، والكيمياء التناسقية، والديناميكا الحرارية، والكيمياء الكهروكيميائية في عملية واحدة تهدف في النهاية إلى نقل الذهب من حالته الصلبة إلى صورة كيميائية ذائبة يمكن فصلها.
وفي المقابل، فإن استخدام السيانيد يرتبط بمخاطر بيئية وصحية مهمة، ولذلك لا يمكن فصل دراسة فعاليته الكيميائية عن ضرورة الإدارة الآمنة للسيانيد ومخلفاته.





تعريفات:

1. الفلزي
الفلزي يعني أن العنصر أو المادة موجودة في صورة فلز حر، أي أن ذرات العنصر تكون مرتبطة ببعضها في بنية معدنية وليست موجودة أساسًا على هيئة أيونات أو مركبات كيميائية.
في حالة الذهب، عندما نقول الذهب الفلزي Au^0، فنقصد الذهب في حالته العنصرية، حيث تكون حالة أكسدته صفرًا.
في مقالك:
الذهب الفلزي هو الشكل الذي يوجد عليه الذهب قبل أن يتأكسد وينتقل إلى المحلول أثناء السياندة.
________________________________________
2. الهيدروميتالورجية (Hydrometallurgy)
هي فرع من علم استخلاص المعادن يعتمد على المحاليل المائية والتفاعلات الكيميائية في الوسط المائي لاستخلاص الفلزات من الخامات.
بصورة عامة، يُحوَّل الفلز الموجود في الخام إلى نوع كيميائي ذائب في محلول، ثم يُفصل أو يُستخلص من هذا المحلول في مراحل لاحقة.
في السياندة:
يُحوَّل الذهب من الحالة الصلبة إلى معقد ذائب هو:
[Au(CN)_2 ]^-

لذلك تُعد السياندة عملية هيدروميتالورجية.
________________________________________
3. الكهروكيميائية (Electrochemical)
الكهروكيميائية هي ما يتعلق بالعلاقة بين التفاعلات الكيميائية وانتقال الإلكترونات والجهود الكهربائية.
التفاعلات الكهروكيميائية تتضمن عادةً عمليات أكسدة واختزال، حيث تفقد مادة إلكترونات بينما تستقبلها مادة أخرى.
في السياندة:
يتأكسد الذهب ويفقد إلكترونات، بينما يحدث اختزال للأكسجين، ولذلك يمكن فهم السياندة من منظور كهروكيميائي.
________________________________________
4. الفلزات الانتقالية (Transition Metals)
هي مجموعة من العناصر الفلزية التي تتميز بوجود مدارات dغير ممتلئة في الذرة أو في بعض حالات الأكسدة، ولذلك تمتلك كيمياء متنوعة ومعقدة.
من أمثلتها: الحديد، النحاس، النيكل، والذهب.
الذهب Auيُصنَّف ضمن الفلزات الانتقالية، وله حالات أكسدة متعددة، ومن أهمها في السياندة Au(I).
________________________________________


5. المعادن النبيلة (Noble Metals)
هي فلزات تتميز عمومًا بمقاومتها العالية للأكسدة والتآكل والتفاعل الكيميائي مقارنةً بالعديد من الفلزات الأخرى.
ومن أشهرها الذهب والبلاتين، مع وجود اختلافات في تعريف المجموعة بحسب السياق العلمي.
أهمية ذلك في مقالك:
كون الذهب من المعادن النبيلة يفسر جزئيًا سبب صعوبة تحويل الذهب الفلزي Au^0إلى صورة ذائبة؛ إذ لا يتأكسد بسهولة في الظروف العادية.
________________________________________
6. الذهب الأحادي (Au(I))
الذهب الأحادي هو الذهب الذي تكون حالة أكسدته +1.
يرمز إليه:
Au(I)

وهذا يعني أن ذرة الذهب فقدت إلكترونًا واحدًا مقارنةً بحالتها الفلزية Au^0.
في السياندة، يرتبط الذهب في حالة +1بالسيانيد ليكوّن:
[Au(CN)_2 ]^-

وهذا المعقد هو الصورة المهمة التي يوجد فيها الذهب ذائبًا في محلول السياندة.
ملاحظة: كلمة "أحادي" هنا تشير إلى حالة الأكسدة +1، وليس إلى أن الذهب موجود كذرة منفردة.
________________________________________
7. الأكسدة (Oxidation)
الأكسدة هي عملية فقدان الإلكترونات من نوع كيميائي.
مثلاً:
Au^0→Au^++e^-

في هذا المثال فقد الذهب إلكترونًا، ولذلك حدثت له أكسدة.
ومن الطرق الأخرى لتعريف الأكسدة أنها زيادة في عدد الأكسدة للعنصر.
في السياندة:
يجب أن يتأكسد الذهب الفلزي لكي ينتقل من:
Au^0

إلى حالة أكسدة أعلى يمكنها تكوين المعقد الذائب مع السيانيد.
________________________________________


8. الكيمياء التناسقية (Coordination Chemistry)
هي فرع من الكيمياء يدرس المعقدات التي تتكون عندما ترتبط ذرات أو أيونات فلزية بأنواع كيميائية أخرى تسمى الربيطات (Ligands).
مثلاً في:
[Au(CN)_2 ]^-

يكون الذهب هو المركز الفلزي، بينما يكون السيانيد CN^-هو الربيطة.
الكيمياء التناسقية تدرس طبيعة هذه الروابط، وبنية المعقدات، وثباتها، وخواصها.
في مقالك:
تفسر الكيمياء التناسقية كيف يستطيع السيانيد الارتباط بالذهب وتكوين معقد مستقر وذائب.
________________________________________
9. المعقدات التناسقية (Coordination Complexes)
هي أنواع كيميائية تتكون من مركز فلزي مرتبط بواحدة أو أكثر من الربيطات.
مثال مقالك:
[Au(CN)_2 ]^-

هنا:
	Au(I)= المركز الفلزي.
	CN^-= الربيطة.
	عدد ربيطات السيانيد المرتبطة بالذهب = 2.
	الشحنة الكلية للمعقد = -1.
إذن ثنائي سيانيد الذهب(I) هو معقد تناسقي.
________________________________________
10. ثابت التكوين (Formation Constant, K_f)
هو مقدار يعبّر عن مدى ميل مكونات المعقد إلى الاتحاد وتكوين المعقد عند حالة الاتزان.
بالنسبة إلى:
Au^++2CN^-⇌[Au(CN)_2 ]^-

يُكتب ثابت التكوين:
K_f=[Au(CN)_2^- ]/([Au^+ ] [CN^- ]^2 )

كلما كان K_fكبيرًا، كان الاتزان يميل بدرجة أكبر نحو تكوين المعقد، في الظروف التي ينطبق عليها هذا الثابت.
________________________________________
11. الديناميكا الحرارية (Thermodynamics)
هي فرع من الكيمياء والفيزياء يدرس الطاقة والتغيرات فيها أثناء العمليات الكيميائية والفيزيائية، وما إذا كان نظام ما يميل ترموديناميكيًا إلى الانتقال من حالة إلى أخرى.
ومن أهم الكميات فيها:
	الطاقة الحرة لغيـبس ΔG
	الإنثالبي ΔH
	الإنتروبيا ΔS
في السياندة:
تساعد الديناميكا الحرارية على فهم استقرار معقد الذهب–السيانيد واتجاه التفاعلات الكيميائية.
________________________________________
12. الكيمياء الكهروكيميائية (Electrochemistry)
هي فرع من الكيمياء يدرس التفاعلات التي تتضمن انتقال الإلكترونات وعلاقتها بالجهد الكهربائي.
وتركز خصوصًا على تفاعلات:
	الأكسدة.
	الاختزال.
	انتقال الإلكترونات.
	الجهود الكهربائية.
في السياندة:
يمكن النظر إلى أكسدة الذهب واختزال الأكسجين كتفاعلين مرتبطين بانتقال الإلكترونات على سطح الذهب.
________________________________________
13. الإنتروبيا (Entropy, S)
الإنتروبيا هي كمية ترموديناميكية تصف، بصورة مبسطة، كيفية توزيع الطاقة والمادة وعدد الحالات المجهرية الممكنة للنظام.
لذلك فهي ليست مجرد مرادف لـ"الفوضى"، رغم أن هذا الوصف يستخدم أحيانًا للتبسيط.
تدخل الإنتروبيا في الطاقة الحرة وفق العلاقة:
ΔG=ΔH-TΔS

حيث:
	ΔG= التغير في الطاقة الحرة.
	ΔH= التغير في الإنثالبي.
	T= درجة الحرارة المطلقة.
	ΔS= التغير في الإنتروبيا.
في تكوين المعقدات:
يمكن أن يساهم تغير الإنتروبيا، إلى جانب تغير الإنثالبي، في تحديد مدى ملاءمة تكوين المعقد ترموديناميكيًا.
________________________________________
14. الإنثالبي (Enthalpy, H)
الإنثالبي هي كمية ترموديناميكية مرتبطة بمحتوى الطاقة الحرارية للنظام عند ضغط ثابت، ويُستخدم التغير فيها ΔHلوصف الحرارة الممتصة أو المنطلقة في كثير من العمليات عند ضغط ثابت.
بصورة مبسطة:
ΔH=H_"النواتج" -H_"المتفاعلات" 

	إذا كانت ΔH<0، فالعملية طاردة للحرارة.
	إذا كانت ΔH>0، فالعملية ماصة للحرارة.
لكن قيمة ΔHوحدها لا تحدد تلقائيًا ما إذا كان التفاعل مفضّلًا ترموديناميكيًا؛ إذ يجب أيضًا أخذ الإنتروبيا ودرجة الحرارة في الاعتبار من خلال ΔG.
________________________________________
15. التخميل (Passivation)
التخميل هو تكوّن طبقة أو حالة سطحية تقلل من سرعة استمرار التفاعل الكيميائي أو الكهروكيميائي على سطح المادة.
بمعنى أبسط: يصبح السطح أقل نشاطًا، فتُصبح عملية التفاعل أبطأ.
قد تنتج طبقة التخميل من تراكم مادة على السطح أو تكوّن نوع كيميائي سطحي يعيق وصول المواد المتفاعلة إلى السطح أو انتقال الإلكترونات.
في السياندة:
يمكن لبعض الأنواع الكيميائية الممتزة على سطح الذهب أن تؤثر في سرعة الأكسدة وتعيق استمرار التفاعل، ولذلك يُناقش التخميل عند دراسة آلية السياندة على المستوى السطحي.
العلاقة بين أهم هذه المصطلحات
يمكنك تصورها بهذا التسلسل:
"الذهب الفلزي " Au^0→"أكسدة"→Au(I)→"كيمياء تناسقية مع " CN^-→[Au(CN)_2 ]^-

ثم تساعد الديناميكا الحرارية في وصف استقرار المعقد، بينما تساعد الكهروكيمياء في فهم انتقال الإلكترونات وأكسدة الذهب واختزال الأكسجين، ويمكن أن تؤثر كيمياء السطح والتخميل في سرعة استمرار العملية.

`
    },

	{
      title: "",
      date: "2026-10-7",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/white-rabbit.avif",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/white-rabbit-1.webp",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/white-rabbit-2.jpg"
		   ],
      content: `Netflix made an anime adaptation of Devil May Cry.

The main character is Dante, a half-human, half-demon, and the son of Sparda.

But that's a topic for the next post.

For now, I want to talk about the White Rabbit.

An interesting character who is fighting against humans because of the way they mistreated and killed demons. His goal is basically revenge.

But that wasn't the interesting part.

What I found interesting was his personality.

The White Rabbit was calm, intelligent, elegant, and extremely calculating.

He didn't just have a plan.

He planned everything like he was 10 steps ahead of everyone else.

When his enemies thought they finally had him, he would turn around and show them exactly why they were wrong.

They thought they had won?

He would show them what failure actually looked like.

Even when something seemed to go wrong for him, it often felt like it was already part of his plan.

And the most interesting thing was that he showed almost no fear.

No panic.

No hesitation.

He was always in control.

He was a demon, or at least that's what we believed.

Then we slowly learned his backstory.

He was actually human.

He had disguised himself as a demon because he wanted revenge on humans for the way they treated and killed demons.

And this is where I think his character gets really interesting.

Because as his disguise started getting ripped away, so did his personality.

And honestly, the human version of the White Rabbit didn't last very long before we started seeing a completely different side of him.

He became angry.

He started raging.

He relied more and more on violence.

Instead of carefully planning his way out of situations, his solution became more like:

Use violence. Destroy the problem. Keep going.

The calm mastermind started disappearing.

The more human he became, the more reckless and emotional he became.

Until eventually, when the disguise was completely gone, we saw the White Rabbit as a human — nervous, screaming, shouting, panicking, and losing control.

And I don't know if Netflix intentionally did this, but I found the contrast really interesting.

White Rabbit as a demon:
Calm. Calculating. Intelligent. Elegant. 10 steps ahead. Almost fearless. Even his failures seemed to be part of the plan.

White Rabbit as a human:
Angry. Emotional. Reckless. Violent. Raging. Losing control.

And I don't think the point is that demons are good and humans are bad.

Both sides were capable of horrible things, and the White Rabbit himself was far from innocent.

What I find interesting is how the show almost connects his human identity with the loss of the personality he created for himself.

The “demon” version of him was the calm, controlled mastermind.

But once that identity was stripped away, we saw the human underneath.

And that human was much more unstable.

Maybe being human doesn't automatically make someone civilized.

And maybe being a demon doesn't automatically make someone a monster.

Sometimes the mask you create can become more controlled, more confident, and more powerful than the person underneath it.`
    },
	
	
	   {
      title: "",
      date: "2026-09-30",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/white.webp",
		   ],
      content: `Why don’t healthy cells in our body attack each other?

Inside the human body are trillions of cells belonging to different tissues and organs, living side by side every moment. Skin cells interact with neighboring cells, brain cells constantly communicate with one another, and immune cells move throughout the body.

Yet healthy cells generally do not treat one another as foreign invaders.

How does that work?

The truth is that a cell does not “know” that another cell belongs to the same body in the way we recognize members of our own family.

Instead, the body relies on a complex system of molecular markers and signals that helps distinguish what belongs to the body from what may represent a threat.

Cells carry proteins and other molecules on their surfaces that act as molecular identification markers. Among the most important are molecules called major histocompatibility complex, or MHC.

You can think of MHC molecules as tiny display panels on the surface of a cell.

Cells use them to present fragments of proteins from inside the cell. Immune cells, especially T cells, can examine these displays and monitor what is happening inside the cell.

When the signals look normal, there is usually no reason for an aggressive immune response.

But if abnormal signals appear, such as fragments of viral proteins produced inside an infected cell, the immune system may recognize that something is wrong and respond.

However, recognizing cells does not depend on MHC alone.

There is an enormous network of cell-surface molecules and chemical signals that cells use to communicate with one another. There are also signals that help immune cells determine when to become active and when to stop.

This leads to one of the most important concepts in immunology: immune tolerance.

The immune system is not simply designed to attack everything that is different. It must also learn not to attack the body's own healthy components.

During the development of immune cells, they go through selection processes that eliminate or control many cells that react too strongly against the body's own molecules.

Additional mechanisms in tissues and throughout the immune system help suppress unnecessary immune responses.

This balance is essential.

An immune system that attacks everything would be just as dangerous as one that could not respond to threats.

The body therefore needs to maintain a delicate balance:

It must recognize danger without attacking itself.

It must respond to infections without causing continuous damage to healthy tissues.

It must monitor cells without destroying them simply because they are different.

When this balance breaks down, autoimmune diseases can occur. In these conditions, the immune system mistakenly attacks the body's own tissues, although the exact mechanisms differ between diseases.

It is also important to understand that the cells in our body are not all identical.

A neuron is different from a liver cell. A muscle cell is different from a skin cell. Each has different functions and different molecular characteristics.

Yet they all exist within the same larger biological system, with mechanisms that help the immune system recognize them as part of the body.

So there is no single signal inside the body that simply tells a cell, “This cell is a friend, and that one is an enemy.”

Instead, there is a sophisticated network of molecular markers, receptors, signals, monitoring systems, and inhibitory mechanisms working together.

The immune system is therefore less like a simple security guard checking whether something is “foreign,” and more like a highly complex surveillance system constantly evaluating what is happening throughout the body.

Healthy cells can coexist because the body continuously maintains this balance between recognition, communication, tolerance, and defense.

In the end, “self-recognition” is not a decision made by individual cells.

It is the result of an enormous molecular information system that allows the body to tolerate its own cells while remaining ready to respond when something truly goes wrong.`
    },
	    {
      title: "",
      date: "2026-09-23",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/cell.png",
		   ],
      content: `How can a single cell “know” where it belongs in the body?

How does a cell know it should become part of an eye, bone, or skin, when almost every cell carries essentially the same DNA?

The answer begins with something fascinating: a cell doesn’t have a map telling it where it is, and no one gives it a direct command saying, “You are going to become part of the eye.”

Instead, the cell reads its surrounding environment.

During embryonic development, cells constantly exchange chemical signals. The concentration of these signals can vary from one region to another, meaning that a cell in one location may receive a very different set of instructions from a nearby cell.

Cells detect these signals through receptors and translate them into changes inside the cell, especially by turning certain genes on or off.

This is where cellular identity begins to emerge.

A skin cell does not have a completely different genetic library from a bone or eye cell. They largely contain the same genetic information, but they use different parts of it.

It is almost as if every cell has the same enormous book, but each cell reads a different set of chapters.

And chemical signals are only part of the story.

Cells also respond to their neighbors, the physical properties of the surrounding tissue, mechanical forces, and changes that occurred earlier during development.

So when a developing cell becomes a neuron, a skin cell, or a bone cell, it isn’t consciously making a decision.

It is responding to a continuous stream of information from its environment, and those responses gradually change which genes are active.

Even more remarkably, cells don’t just receive signals. They send them too.

One cell can influence its neighbors, those neighbors can influence others, and these interactions create patterns that guide the development of entire tissues and organs.

So when we look at an eye, a bone, or a patch of skin, we are not simply looking at a collection of cells.

We are looking at the result of an enormous conversation between cells, genes, chemical signals, and the physical environment.

Perhaps the most fascinating question isn’t simply:

“How does a cell know where it is?”

It is:

“How can billions of cells communicating with one another turn a tiny group of cells into an organized human body?”`
    },
	    {
      title: "",
      date: "2026-09-16",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/protein1.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/protein2.png"
		   ],
      content: `Protein Folding and Misfolding

Proteins are among the most important molecules in every living organism. They help build cells and tissues, transport molecules, accelerate chemical reactions, send signals, defend the body, and carry out countless other biological functions. But before a protein can perform its job, something remarkable has to happen: it must fold into the correct three-dimensional structure.

A protein begins as a long chain of amino acids. The order of these amino acids is determined by genetic information, but the chain does not remain straight. Chemical interactions between different parts of the molecule cause it to bend, twist, and fold into a specific shape.

This three-dimensional structure is essential because a protein's shape determines how it interacts with other molecules. For example, enzymes have precisely shaped active sites that allow them to bind particular molecules and catalyze chemical reactions. Antibodies have structures that allow them to recognize specific targets. A change in shape can therefore change the function of the entire protein.

Protein folding is influenced by many factors, including the amino acid sequence, chemical interactions, temperature, cellular conditions, and specialized molecules called molecular chaperones. These chaperones can help newly produced proteins fold correctly and can sometimes prevent proteins from forming harmful structures.

However, proteins do not always fold correctly. A misfolded protein may lose its normal function or acquire abnormal interactions with other proteins. Misfolded proteins can sometimes stick together and form aggregates that are difficult for cells to remove.

The accumulation of abnormal protein aggregates has been associated with several diseases. Examples include Alzheimer’s disease, Parkinson’s disease, Huntington’s disease, and some forms of amyloidosis. Different diseases involve different proteins and molecular mechanisms, but they share the broader problem of proteins adopting abnormal structures or accumulating in harmful ways.

Cells have sophisticated systems for maintaining protein quality. They can recognize damaged or misfolded proteins, attempt to refold them, or break them down when they cannot be repaired. These processes are especially important because proteins are constantly being produced, modified, damaged, and replaced throughout our lives.

Scientists are still studying why protein-folding systems sometimes fail and how these failures contribute to disease. Understanding these mechanisms could help researchers develop new approaches for detecting, preventing, or treating disorders involving protein misfolding.

Protein folding shows just how much biological function depends on molecular structure. A protein may be made from the correct amino acids, yet if those molecules do not arrange themselves into the right shape, the protein may not work as intended.

At the microscopic level, the difference between a functional protein and a harmful one can come down to something as fundamental as shape.`
    },
	  {
      title: "",
      date: "2026-09-9",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/virus2.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/virus1.webp"
		   ],
      content: `VIRUSES THAT INFECT OTHER VIRUSES

What if viruses weren’t always the smallest threat?

What if some viruses could actually be infected by something even smaller?

It sounds strange, but scientists have discovered exactly that.

These unusual biological entities are called virophages, a name that roughly means “virus eaters.” Unlike ordinary viruses, which infect living cells, virophages can interfere with the reproduction of other viruses.

To understand how strange this is, we first need to understand how viruses work.

A virus cannot reproduce on its own. It needs to enter a living cell and use the cell’s machinery to make copies of itself. Once inside, the virus takes advantage of the cell’s resources to produce more viral particles.

But some viruses are enormous compared with typical viruses. These are known as giant viruses.

Giant viruses can have surprisingly complex genomes and can infect organisms such as microscopic amoebas.

And this is where virophages enter the story.

A virophage can enter the same host cell as a giant virus. Instead of simply attacking the giant virus directly, the virophage can use the giant virus's replication machinery to produce copies of itself.

In other words, the virophage can essentially hijack the machinery that another virus is using.

This creates an unusual three-way battle:

The host cell is trying to survive.

The giant virus is trying to reproduce.

And the virophage is using the giant virus's machinery to reproduce itself.

One famous example is Sputnik, a virophage discovered by scientists in 2008. It was found associated with a giant virus infecting amoebas.

Scientists discovered that Sputnik could reproduce inside cells that were also infected by the giant virus. Even more interestingly, its presence could interfere with the giant virus's ability to produce normal viral particles.

This discovery changed the way scientists think about viruses.

For a long time, viruses were generally viewed as simple parasites that infect living cells. But virophages showed that the viral world can be much more complicated.

There can be relationships and conflicts between different viruses themselves.

Scientists are still trying to understand exactly how widespread virophages are and what role they play in nature.

They may influence populations of giant viruses, which could in turn affect the organisms those viruses infect. This means virophages could potentially have an indirect effect on entire microscopic ecosystems.

The fascinating part is that the battle doesn't stop there.

Scientists have discovered genetic evidence suggesting that some organisms may have acquired genes from virophages or viruses during evolution. This raises even more questions about how viruses and other forms of life have influenced one another throughout Earth's history.

So, are virophages technically "alive"?

That's another difficult question.

Viruses themselves occupy a strange position in biology because they cannot reproduce independently and rely on host cells. Virophages make this even more complicated because they depend on other viruses as part of their reproductive strategy.

They challenge our basic ideas about what a virus is, what a parasite is, and even what we should consider "life."

The microscopic world is far more competitive than it looks.

There are organisms fighting organisms, viruses infecting cells, giant viruses competing with virophages, and virophages using viruses to reproduce.

And all of this can happen inside a single microscopic host cell.

The strange truth is that even viruses can have enemies.`
    },
	   {
      title: "",
      date: "2026-09-2",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/chess3.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/chess2.webp",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/chess1.jpg"
		   ],
      content: `♟️ The 1,500-Year Journey of Chess: From Battlefield to Brain Game

Imagine it’s the 6th century.

You’re sitting in ancient India, watching a game unfold on a wooden board.

But this isn’t the chess we know today.

The board represents a battlefield.
The king is there.
Soldiers surround him.
Elephants, horses, chariots, and infantry prepare for war.

The game is called Chaturanga.

And without anyone realizing it, a game is born that will survive for more than a thousand years.

🌍 Then, the journey begins...

From India, the game travels west into Persia, where it becomes known as Shatranj.

The Persians add their own ideas and culture to the game.

Then comes a dramatic moment:

Persia falls to the Arab armies.

But instead of disappearing, chess travels with the conquerors.

♟️ It spreads across the Islamic world…
♟️ Reaches North Africa…
♟️ Enters Europe through Spain and other routes…

And the game keeps changing.

By medieval Europe, the board looks increasingly familiar — but the pieces are still surprisingly weak.

The queen, for example, is nothing like the powerful queen we know today.

Then, around the 15th century, everything changes.

💥 The Queen becomes powerful.

Suddenly, she can move across the board in almost any direction.

Games become faster.

Attacks become more explosive.

And chess transforms from a slow strategic battle into something much closer to the game we recognize today.

Fast forward a few centuries...

👑 Kings and queens play it.
🧠 Intellectuals obsess over it.
☕ Cafés become famous chess meeting places.
🏆 The first world championship era arrives.

Then chess enters the modern age.

In 1972, Bobby Fischer faces Boris Spassky in the famous "Match of the Century."

Chess becomes more than a board game.

It becomes a symbol of the Cold War.

Then comes another turning point.

💻 The computer enters the chessboard.

In 1997, IBM's Deep Blue defeats world champion Garry Kasparov.

For the first time, humanity sees something extraordinary:

A machine can calculate chess positions better than the world's greatest player.

But chess doesn't disappear.

It evolves again.

♟️ Computers become training partners.
♟️ Engines analyze millions of positions.
♟️ Online chess brings players together from across the planet.
♟️ And today, AI systems can play at a level humans struggle to comprehend.

And yet...

The board hasn't changed.

64 squares.
32 pieces.
Two players.

What started as a simulation of an ancient battlefield became a game of kings, then a test of human intelligence, then a battlefield between humans and machines.

Chess didn't survive 1,500 years because it stayed the same.

It survived because it kept evolving.

And perhaps that's the most beautiful thing about chess:

Every generation thinks it has finally understood the game...

Until someone makes the next move. ♟️`
    },
  {
      title: "Neutered cats",
      date: "2026-08-26",
      photos: [
        "https://youtu.be/hr9V9RVQym8"
		   ],
      content: `**Why do neutered cats often need different food? 🐱**

Neutering is not simply a reproductive procedure. It causes hormonal changes that can affect a cat’s appetite, activity level, metabolism, and energy needs.

Here is what happens:

### 1. Neutering changes the hormones

After neutering, sex hormone levels drop significantly.

As a result, many cats experience:

* Lower energy requirements
* Increased appetite
* Less activity
* A greater tendency to gain weight

Not every cat will experience all of these changes, but the risk of weight gain increases after neutering.

### 2. The problem starts when food intake doesn't change

Imagine that before neutering, your cat needs a certain amount of energy to maintain its weight.

After neutering, its body may need fewer calories.

If the cat continues eating the same amount—or has unlimited access to food—it may consume more calories than it actually needs.

The result is:

**Neutering → lower energy needs + increased appetite → excess calories → weight gain → obesity**

### 3. Why is obesity a serious problem?

Extra weight is not just a cosmetic issue.

Obesity can increase the risk of:

* Diabetes
* Joint and mobility problems
* Reduced activity
* Certain urinary problems
* Other chronic health issues

This is why weight management becomes especially important after neutering.

### 4. So why is there food specifically for neutered cats?

The main purpose of “Neutered” or “Sterilized” food is to help manage the cat’s new nutritional needs.

These foods are often formulated with:

* Appropriate calorie density
* Controlled fat and energy levels
* Nutrients that support lean muscle
* Ingredients designed to help with satiety
* Nutritional considerations for urinary health in some formulas

The goal is simple:

**Give the cat all the nutrients it needs without giving it more calories than it needs.**

### 5. Does every neutered cat absolutely need special food?

Not necessarily.

A neutered cat can remain perfectly healthy on a high-quality, complete and balanced diet if its calorie intake is properly controlled and its weight is monitored.

The important thing is not simply the word **“Neutered”** on the package.

What matters is:

**How many calories does the cat need?
How much is it actually eating?
What is its body condition?
Is it maintaining a healthy weight?
Is it getting enough water?**

### The key idea

Neutering changes the cat’s hormonal environment, and this can change how much food and energy the cat needs.

If we continue feeding the cat exactly as we did before neutering, without adjusting for these changes, the cat may gradually gain weight.

So the purpose of neutered-cat nutrition is not that the cat has suddenly become “sick.”

It is about **adapting its diet to its new physiology and preventing problems before they start.**

**Neutering → hormonal changes → different energy needs → adjust nutrition → maintain a healthy weight → healthier cat.** 🐾`
    },
	  {
      title: "",
      date: "2026-08-19",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/facts.png"
		   ],
      content: `Real Facts You Might Not Have Known

	  
1. You carry traces of organisms that lived billions of years before you.
Many of the basic mechanisms inside your cells can be traced back to extremely ancient ancestors.

2. Your body is not made up only of human cells.
Huge numbers of microorganisms live inside you and on your skin, forming a complex biological system together with you.

3. Your heart does not need you to remember to keep it beating.
Its cells can generate the electrical activity that regulates its rhythm automatically.

4. Your brain can create memories of events that did not happen exactly the way you remember them.
Memory is not a video recording; it is a reconstruction.

5. When you were an embryo, your body was building your organs before you had any awareness of your existence.
Millions of processes were happening inside you without any conscious control from you.

6. Some cells in your body may carry genetic mutations that are different from those in other cells.
Therefore, not all the cells in your body necessarily have perfectly identical genomes.

7. Your brain can change its structure in response to what you repeatedly do.
Learning is not simply “adding information”; experience can change neural connections.

8. Bone is alive.
Your bones are constantly broken down and rebuilt by specialized cells. They are not simply lifeless solid structures.

9. Your retina is part of your nervous system, not simply a biological camera.
Visual information begins being processed before the signals reach other parts of the brain.

10. Almost every cell in your body contains a huge set of instructions for building an entire body, but it uses only a fraction of them.
An eye cell and a muscle cell contain very similar DNA, but they use different sets of genes.

11. The mitochondria inside your cells have their own DNA.
Even stranger, they are believed to have originally been free-living organisms that entered into a symbiotic relationship with the ancestors of our cells long ago.

12. Your perception of your own body can change.
Your brain creates an internal model of your body, and under certain circumstances, it can be tricked into believing that something external is part of your body.

13. You carry traces of ancient viruses inside your genome.
Some viruses that infected distant ancestors left parts of their genetic material behind, and some of those sequences still exist in humans today.

14. A human being begins life as approximately a single cell and eventually becomes an organism made up of trillions of specialized cells.

15. Your body constantly maintains its temperature even while the environment around you changes.
You are living inside a biological control system that operates continuously.

16. Cells can deliberately destroy themselves when they become dangerous or unnecessary.
This process is called apoptosis, and it is a normal and essential part of development and maintaining the body.

17. You have never directly seen your actual face.
Everything you have seen is a reflection or photograph of your face, not your face from another person's point of view.

18. You do not directly see the world.
Your brain receives electrical signals from your eyes and constructs an internal version of the world from them.

19. The person you were at age five is almost completely gone, yet you still consider yourself the same person.
Your body, thoughts, memories, and personality have all changed.

20. If there were someone physically identical to you who lived a completely different life, they could have memories that made them believe they were the “original” version of you.
So which one of you would actually be “you”?

21. Most of the atoms that make up your body existed billions of years before you were born.
You are literally made of matter that is unimaginably older than you.

22. Some of the stars you see in the sky may no longer exist.
The light reaching your eyes may have started its journey thousands or even millions of years ago.

23. Every night, your conscious experience disappears for hours, and then you wake up assuming that the person who woke up is the same person who went to sleep.
There is no continuous conscious experience connecting the two moments.

24. You hear your own voice differently from how other people hear it.
When you speak, sound reaches you through the air and also through vibrations traveling through your body.

25. Your brain can fill in things that are not actually there without telling you that it has done so.
This means you can be extremely confident about something that did not happen exactly as you remember it.

26. You may have already walked past someone who will become extremely important in your future without knowing it.

27. The person you will be 20 years from now exists as a possible future version of you, but they know nothing about your current life.
One day, you may look back at your present self almost as if you were looking at another person.

28. There are people who remember you right now while you have no idea that they are thinking about you.

29. Your personality can change gradually to the point where, years from now, you may disagree with decisions you make today, yet you will still say, “I was the one who did that.”

30. Your body is not as physically “fixed” as it appears.
You are a constantly changing system: materials enter, materials leave, cells are renewed, and other cells die.

31. The number of people older than you does not simply increase as you grow older.
As time passes, some people older than you die, while people who were younger than you become older than you. The number of people older than you is constantly changing and does not necessarily move in only one direction.

32. When you think about yourself, the thing trying to understand “Who am I?” is itself part of the thing it is trying to understand.

share with me your thoughts ..... `
    },
	  
	   {
      title: "LOVE U BB",
      date: "2026-08-13",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/promis.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/promis1.jpg"
		   ],
      content: `I’ve been thinking a lot about us lately, about how far we’ve come and how much more there is ahead of us. And honestly, one of the most beautiful things about loving you is knowing that our story isn’t just about everything we’ve already experienced together, but about everything we’re still going to experience.

I don’t want to make you promises that sound perfect or unrealistic. I don’t promise that every day will always be easy, or that we’ll never disagree, or that everything will always go exactly how we imagined. But I do want to promise you something real.

I promise to keep choosing you.

As we grow, as our relationship becomes stronger, as life changes around us, I promise that I’ll keep putting effort into us. I’ll keep learning you, understanding you, listening to you, and appreciating the little things that make you who you are. I never want to get so comfortable that I forget how lucky I am to have you.

I also want to be honest with you about something.

I know I’m not perfect. I’m aware that sometimes I make things more difficult for you than they need to be. I know that sometimes I get defensive too quickly, and sometimes I get jealous more than I should. I know there are things about the way I react that I still need to work on.

And I’m not saying that to excuse any of it.

I know that some of these feelings come from how much my love for you keeps growing day after day. The more I love you, the more I care, and sometimes that comes out in ways that I need to learn how to control better. Some things are normal feelings, but I also know that having a feeling doesn’t mean I should let it control how I treat you.

So I promise I’ll keep working on that.

I ask you to be a little patient with me while I’m learning, because I am genuinely dealing with it and trying to become better. And that’s another promise I’m making to you: I will do my best to make loving me easier for you, not harder. I want you to feel safe with me, understood by me, and loved by me.

We’re still in a phase where we’re learning each other. We’re still figuring out our differences, adapting to each other, understanding each other’s points of view, and learning what makes each other feel loved. We’re still making our own little rules and understanding what works for us and what doesn’t.

And honestly, I’m proud of us for where we’ve gotten.

I’m proud of how we’re learning to deal with things. I’m proud that we’re not pretending everything is perfect, but instead actually trying to understand each other and improve. I believe that’s the healthy way to build something real. We’re learning, adapting, growing, and becoming better together.

And I truly believe we’ll get to the goal we both want.

I promise that when things get difficult, I won’t only want to be there for the easy parts. I want to be there when you’re happy, when you’re stressed, when you’re excited, when you’re tired, when you need someone to listen, and when you don’t even know what you need. I want to be the person you can always come back to.

I promise to communicate with you, even when it’s hard. To talk instead of assuming. To understand instead of immediately getting defensive. To fix things instead of letting pride get in the way. Because I don’t want us to be two people who are perfect together. I want us to be two people who are willing to work through things together.

And there’s another promise I want to make to you.

I promise you, I will never be the kind of husband who gets irritated with his wife, distances himself from her, pulls away, or avoids closeness. No matter what happens between us, no matter the reason, and no matter any other stupid reason that won’t change the fact that now I’m yours and you’re mine. We’re happily together, building our happiness on the destruction of the past, "together" and "side by side".  

No matter what happens.

No matter what we go through.

No matter how difficult a situation becomes.

I know what I’m signing up for, and I’m willing to deal with everything that comes with it—not because I’m forced to, but because I willingly choose you and everything that comes with loving you.

And honestly, I don’t think this promise will ever be difficult for me to keep. You won’t have to see me struggling to remember why I chose you.

Because, daah… I’m in love with you.

And when I say I’m in love with you, I mean it in the deepest way I know how to explain. Nothing—and I mean nothing—will change that. Nothing will make my love for you become less, not even for a second.

I want more memories with you. More random nights, more long conversations, more laughs over things that probably aren’t even funny to anyone else, more pictures we’ll look back at years from now, more places we haven’t seen, more experiences we haven’t had, and more ordinary days that somehow become special simply because they were with you.

I want to see you achieve your dreams and be beside you while you become everything you want to be. I want to celebrate your wins like they’re my own, support you through your setbacks, and remind you of how capable you are whenever you forget.

I don’t know exactly what the future has waiting for us, and I don’t think we need to know every detail yet. But I know I want to keep moving forward with you.

I want to see where this love takes us.

I want to keep watching our relationship grow from where it is now into something even stronger, deeper, and more meaningful. I want to keep learning you, even years from now. I want to keep discovering new sides of you and falling in love with them.

And if one day we look back at this version of us, I hope we’re proud of how much we grew together. I hope we remember the little moments, the difficult moments, the stupid arguments, the endless laughs, the late-night talks, and everything in between.

I hope we can say that through every stage, we kept choosing each other.

So my promise to you isn’t just about forever.

It’s about every day between now and forever.

I promise to keep loving you, keep choosing you, keep supporting you, keep growing with you, keep working on myself for us, and keep putting my heart into this relationship.

I promise to never stop trying just because we’ve gotten comfortable.

I promise to never let a difficult moment make me forget how much you mean to me.

I promise that even when we’re still learning, adapting, and figuring things out, I’ll remember that we’re on the same team.

And I promise that whatever comes next, I want to experience it with you.

I wrote this as a post because I want it to stay documented. I want you to be able to come back to it one day and remind me of the promises I made to you. I want these words to exist somewhere so that no matter how much time passes, you can always look back and know exactly what I promised you.

No matter what we go through.

No matter what happens.

Nothing will change what I feel for you.

I will always be by your side.

Forever and beyond, Insha’Allah.
`
    },
 {
      title: "",
      date: "2026-08-13",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/allais.jpg"
		   ],
      content: `Why do people sometimes make decisions that seem irrational—even when the probabilities are right in front of them?

The Allais Paradox is a classic example from economics and decision theory that shows how human preferences can contradict expected utility theory.

Imagine you’re given a choice:

Option A:
100% chance of winning $1 million

Option B:
🎲 89% chance of winning $1 million
🎲 10% chance of winning $5 million
🎲 1% chance of winning nothing

Most people choose A.

That makes intuitive sense. Even though B gives you a chance at $5 million, A guarantees you walk away with $1 million.

Now imagine a second choice:

Option C:
🎲 11% chance of winning $1 million
🎲 89% chance of winning nothing

Option D:
🎲 10% chance of winning $5 million
🎲 90% chance of winning nothing

Here, many of the same people choose D.

And this is where things get interesting.

If you chose A over B in the first scenario, and D over C in the second, your preferences are inconsistent with the assumptions of standard expected utility theory.

Why?

The key is the certainty effect.

We tend to give a disproportionately high value to outcomes that are certain. A guaranteed $1 million feels fundamentally different from a 99% chance of getting $1 million—even though the difference in probability is only 1 percentage point.

But when neither outcome is certain, we become much more willing to take the risk for a potentially larger reward.

The Allais Paradox matters because it shows that people aren't always calculating probabilities and expected payoffs like perfectly rational machines.

Our decisions are influenced by how we perceive risk, certainty, and potential losses.

And that insight became hugely important in behavioral economics, helping pave the way for later theories about how people actually make decisions under uncertainty.

Sometimes, we don't just ask “What has the highest expected value?”

We also ask:

“How certain am I that I’ll get something?” `
    },
	   {
      title: "",
      date: "2026-08-12",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/robin1.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/robin2.jpg"
		   ],
      content: `Batman didn’t have one Robin.

He had a legacy.

The Robin identity was never just a sidekick costume. Each person who became Robin changed Batman, challenged him, and carried a different piece of his mission forward.

1. Dick Grayson — The First Robin

Dick was a young circus acrobat whose parents were murdered in front of him. Bruce saw the same kind of pain he had experienced in Dick, but instead of letting that pain turn him into Batman, he gave Dick a different path.

Dick became the first Robin.

He was everything Batman wasn’t: optimistic, energetic, social, and willing to bring some light into Bruce’s life. He became incredibly skilled and eventually realized he couldn’t stay Robin forever.

He created his own identity: Nightwing.

Dick taught Batman that Gotham didn’t have to be faced alone, and that Bruce Wayne could actually have a family.

2. Jason Todd — The Second Robin

Jason was very different.

Bruce found him trying to steal the tires off the Batmobile. He was angry, reckless, and already living a life shaped by crime and poverty.

Bruce took him in and trained him to become Robin.

Jason was more aggressive than Dick. He fought with anger and wanted criminals to suffer for what they had done.

Eventually, that anger became part of his tragedy.

The Joker kidnapped Jason and brutally beat him before killing him in an explosion.

Bruce lost Robin.

But Jason's death wasn't permanent.

In the comics, he was eventually brought back through a combination of the Lazarus Pit and reality-altering events. Talia al Ghul eventually became involved in his restoration, and Jason returned physically alive but deeply damaged and unstable.

He was later manipulated and trained, eventually becoming Red Hood.

But Jason wasn't simply angry because Batman failed to save him.

He was angry because Batman let the Joker live.

From Jason's perspective, the Joker had murdered him, yet Batman still refused to break his one rule: killing.

So Jason's conflict with Batman became deeply personal.

He was essentially asking:

What is the point of Batman's rule if the Joker is allowed to keep killing people?

Jason taught Batman one of his hardest lessons: sometimes saving someone doesn't mean you can save them from every consequence of the life they've chosen.

3. Tim Drake — The Third Robin

Tim was different from both of them.

He was a detective.

Tim didn't discover Batman's identity because Batman made a mistake.

He deduced it.

He studied Batman and Robin and noticed that Robin's fighting style resembled Dick Grayson's. He connected Dick's history as a circus acrobat with his relationship to Bruce Wayne.

Eventually, Tim figured out:

Bruce Wayne → Batman.
Dick Grayson → Robin.

But Tim realized something even more important.

After Jason's death, Batman was becoming darker and more reckless.

Tim believed Batman needed a Robin.

Not simply because Batman needed help fighting crime, but because Batman needed someone who could keep him from being consumed by his grief and anger.

So Tim didn't become Robin because Bruce rescued him.

He basically argued his way into the role.

Tim eventually became Red Robin, continuing the legacy in his own way.

He taught Batman that sometimes being Robin wasn't about being saved by Batman.

Sometimes Robin was the one saving Batman.

4. Stephanie Brown — The Robin Who Wasn't Supposed To Be

Stephanie had already been fighting crime as Spoiler when she briefly became Robin.

Her time as Robin was complicated. Bruce didn't fully trust her, and their relationship was difficult.

She eventually left the role, showing something important:

Being Robin isn't simply about wearing the suit.

It's about trust, discipline, and understanding what Batman is asking of you.

Stephanie later returned to crime-fighting as Spoiler and also became Batgirl.

5. Damian Wayne — Batman's Son

Then came Damian.

Damian is different from every Robin before him because he's Bruce Wayne's biological son.

His mother is Talia al Ghul, daughter of Ra's al Ghul, making Damian the grandson of one of Batman's greatest enemies.

Damian was raised largely within the League of Assassins, trained from childhood in combat, assassination, strategy, and weapons.

So when Damian enters Bruce's life, he isn't an ordinary kid who wants to become Robin.

He's already an incredibly dangerous fighter.

The problem is that Damian has been taught that killing is acceptable and that being the strongest makes him superior to everyone else.

Bruce has to teach him the opposite.

Being Batman's son doesn't make him entitled to anything.

Being Robin isn't about being the strongest fighter.

It's about having the strength to choose not to kill.

That's what makes Damian's relationship with Bruce so interesting.

Bruce isn't just training another Robin.

He's trying to raise his own son into a better man than the people who raised him.

And Damian eventually becomes one of the clearest examples of what the Robin legacy really means:

Batman isn't just passing down a costume. He's passing down his values.

And that's the interesting thing about Robin.

Every Robin changed.

Dick brought Batman hope.

Jason brought him pain.

Tim brought him reason.

Stephanie challenged his trust.

Damian forced him to confront his own legacy.

Batman thought he was training Robins to help him fight crime.

But in reality, the Robins were training Batman too.

They taught him how to trust.

How to care.

How to be a father.

How to let people grow beyond him.

And most importantly, they taught him that Batman was never supposed to be a symbol that belonged only to Bruce Wayne.

That's why Robin is a legacy.

The suit changes.

The person changes.

The relationship with Batman changes.

But the idea remains the same:

Batman doesn't create Robins because he needs someone to stand behind him.

He creates them because, eventually, they learn how to stand beside him.`
    },
 {
      title: "Its gonna be long 20 min",
      date: "2026-08-5",
	 photos: [
		 "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/8_8.jpg",
        "https://www.youtube.com/watch?v=QeXC0kXwchw"
		   ],
      content: `The video was meant to be spontaneous,
	  so I sincerely apologize if anything I said was inaccurate, misunderstood,
	  or not communicated in the right way.
	  I also apologize if any of my words came across poorly or gave the wrong impression.
	  That was never my intention, and I'm truly sorry for any confusion or offense caused.`
    },
	   {
      title: "",
      date: "2026-07-29",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/zombi1.jpg",
		"https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/zombi2.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/zombi3.png"
		   ],
      content: `Did You Know There Is a Fungus That Turns Ants Into "Zombies"?

It may sound like something out of a science fiction movie or a horror novel, but it is actually a real biological phenomenon that has fascinated scientists for decades.

The fungus, known as Ophiocordyceps, is a parasitic fungus that infects specific species of ants. It has evolved an extraordinary life cycle that depends on manipulating the behavior of its host to ensure its own survival and reproduction.

How does the process begin?

The story starts when microscopic fungal spores land on an ant as it walks through the forest. These spores attach to the ant's hard outer shell and release enzymes that allow them to penetrate the exoskeleton and enter the body.

Once inside, the fungus begins to grow, feeding on nutrients from the ant without killing it immediately. Instead, it keeps the ant alive long enough to complete the next stage of its life cycle.

Does the fungus actually control the ant's brain?

Surprisingly, recent research suggests that the fungus does not directly invade the ant's brain, as scientists once believed.

Instead, it spreads throughout the ant's body and produces chemical compounds that influence the ant's nervous system and muscles. These chemicals alter the ant's normal behavior, causing it to perform actions that benefit the fungus.

In other words, rather than taking over the brain itself, the fungus changes the biological signals that control the ant's movement and behavior.

What happens to the infected ant?

As the infection progresses, the ant begins behaving strangely. It leaves the safety of its colony, something healthy ants rarely do.

The infected ant then climbs vegetation until it reaches a height with the perfect combination of temperature and humidity for fungal growth.

Once it reaches this ideal location, it performs what scientists call the "death grip." The ant bites tightly onto the underside of a leaf or a small branch with its powerful jaws and remains locked in place.

This behavior is not accidental—it is essential for the fungus to complete its life cycle.

What happens after the ant dies?

After the ant dies, the fungus consumes the remaining tissues inside its body.

Soon afterward, a long stalk grows out of the ant's head or another part of its body. At the tip of this stalk, the fungus develops a fruiting structure that produces thousands of new spores.

When these spores mature, they are released into the air and fall onto the forest floor below, where they can infect other ants and begin the cycle again.

Why does the fungus choose an elevated location?

The elevated position provides ideal environmental conditions for fungal growth while also allowing the spores to spread more effectively through the air.

The place where the ant dies is therefore carefully "chosen" through the fungus-induced behavior because it maximizes the chances of infecting new hosts.

Can this fungus infect humans?

The answer is no.

Ophiocordyceps is highly specialized. Different species of the fungus infect different insects, and each has evolved alongside its specific host over millions of years.

There is no scientific evidence that these fungi can infect humans or manipulate human behavior in the same way. Human body temperature, immune defenses, and biology are completely different from those of insects.

Why are scientists interested in studying it?

Researchers study this remarkable fungus because it provides valuable insights into:

How parasites influence animal behavior.
The chemical communication between parasites and their hosts.
The evolution of host-parasite relationships.
Potential medical and pharmaceutical applications of compounds produced by fungi.

A Remarkable Example of Evolution

Although the phrase "zombie ant" sounds frightening, this phenomenon is actually an extraordinary example of evolution.

Over millions of years, the fungus evolved an incredibly precise strategy to survive and reproduce, while ants evolved defensive behaviors—such as removing infected individuals from the colony—to reduce the spread of infection.

Nature is filled with interactions that seem stranger than fiction, and the relationship between Ophiocordyceps and ants is one of the most fascinating examples of how evolution can shape the lives of living organisms.`
    },
	  {
      title: "",
      date: "2026-07-22",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/cheerio1.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/Cheerios2.png"
		   ],
      content: `Why do tiny floating objects move toward each other on water?

At first glance, two small objects floating on the surface of water shouldn't have any noticeable interaction. Yet, if you place them close together, they often drift toward one another as if an invisible force were pulling them together. This fascinating phenomenon is known as the Cheerios Effect.

The name comes from a simple observation: breakfast cereal pieces, such as Cheerios, floating in a bowl of milk tend to cluster together or move toward the edge of the bowl instead of remaining evenly scattered.

So, what causes this behavior?

The answer lies in the unique nature of water's surface.

Water molecules are strongly attracted to one another through hydrogen bonds. These intermolecular forces create surface tension, causing the surface of water to behave like a thin, stretched elastic membrane.

When a small object floats on the surface, it does not simply rest on a flat layer of water. Instead, its weight and surface properties deform the water surface, creating a tiny depression or elevation around the object.

When another floating object comes nearby, it also deforms the water surface. Rather than interacting directly with each other, the objects interact through these surface deformations.

If both objects create similar curvatures of the water surface, they naturally move toward one another. This happens because joining together reduces the total deformation of the water surface, lowering the system's surface energy. Since physical systems naturally evolve toward the lowest-energy state, the objects appear to attract each other.

On the other hand, if the two objects create opposite types of curvature, bringing them together would increase the deformation and therefore increase the surface energy. In this case, surface tension pushes them apart, producing an apparent repulsion.

It is important to note that weight alone does not determine whether two floating objects attract or repel each other. The outcome depends on several factors, including:

• The object's mass.
• Its size and shape.
• How deeply it sinks into the liquid.
• Whether its surface is hydrophilic (water-attracting) or hydrophobic (water-repelling).

The Cheerios Effect is a beautiful example of how microscopic molecular forces can produce surprisingly large and visible motions. What looks like an invisible attraction between floating objects is actually the result of surface tension working to minimize the energy stored in the curved surface of the liquid.`
    },


	  {
      title: "",
      date: "2026-07-15",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/random3.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/random1.jpg",
		  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/random2.png",
		  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/random.mp4"
		   ],
      content: `At its core, a computer cannot generate truly random numbers. Everything it "randomly" produces is ultimately the result of a deterministic algorithm. If you know the algorithm and its starting state (the seed), you can predict every number it will generate.

This is a fundamental problem for security. Without a source of true unpredictability, you cannot securely generate encryption keys, passwords, session tokens, or any other cryptographic secret.

To solve this, modern processors include a built-in hardware random number generator (HRNG). Instead of relying on mathematics alone, the chip measures a physical phenomenon—typically thermal or electrical noise—which is inherently unpredictable. This raw physical uncertainty is called entropy, and it serves as the primary source of randomness for the system.

Many security companies go a step further by adding independent entropy sources. The goal isn't to replace the hardware generator, but to supplement it with additional unpredictable input from the physical world.

Cloudflare's famous Wall of Entropy is one example. A wall of more than 100 lava lamps is continuously filmed by a camera. The chaotic movement of the wax, combined with changing lighting conditions and other tiny physical variations, produces a stream of unpredictable data. That data is hashed and mixed into the random number generation process, helping seed the cryptographic systems that support Cloudflare's infrastructure.

Notice the name: Wall of Entropy, not Wall of Randomness. In cryptography, the objective isn't randomness for its own sake—it's measurable unpredictability. The more entropy a system has, the harder it becomes for anyone to predict its next output.

Cloudflare didn't invent this concept. They're applying a long-established cryptographic principle: take a physical process with no predictable pattern, convert it into digital data, and use it to establish cryptographic trust.

They've even expanded the idea across different locations. In London, they use a wall of double pendulums. In Austin, suspended kinetic sculptures provide another chaotic physical source. In Lisbon, wave machines generate continuously changing motion. Each installation captures a different form of physical unpredictability.

The same principle appears throughout the industry. PuTTY collects entropy from mouse movements, the Australian National University (ANU) generates random numbers from quantum fluctuations, and Intel's RDRAND instruction relies on thermal noise inside the processor itself.

Although the implementations differ, they're all solving the same problem: how do you take an unpredictable physical phenomenon from the real world and transform it into a trustworthy source of entropy for cryptographic systems?`
    },

	    {
      title: "",
      date: "2026-07-13",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/svsd2.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/svsd1.jpg"
		   ],
      content: `**The More You Know... The More You Lose?**

People often say, *"Knowledge is power."* But what if knowledge isn't power at all? What if it's a burden? What if the ignorant aren't happy because they understand less, but because they simply don't see what the knowledgeable see?

Imagine a child laughing and dancing in the rain, while a climate scientist stands beneath the same sky thinking about climate change, water scarcity, and the disasters that may lie ahead. The rain is the same. Yet knowledge allows one to play, while forcing the other to worry.

Every piece of knowledge opens one door, but quietly closes another. The more you understand people, the less they surprise you. The more you understand politics, the less you trust it. The more you learn about economics, the more realistic your worries about the future become. And once you truly grasp how fragile life is, death begins to accompany every important decision.

So does knowledge make life better... or does it steal away the innocence of living?

It is often said that ignorance is bliss because the ignorant only see the bright side of the picture. The knowledgeable, however, see both the light and the shadows. They notice hypocrisy behind compliments, self-interest behind many relationships, and hidden risks behind beautiful opportunities. Not because they are pessimists—but because they have learned to see what was once invisible.

But then comes the uncomfortable question:

Is happiness built on ignorance really happiness?

If you spent your entire life believing a beautiful lie, only to discover the truth at the very end... were you ever truly happy, or were you simply deceived?

Perhaps the problem isn't knowledge itself, but the price it demands. Truth never negotiates. It takes away the comfort of illusion and replaces it with the weight of certainty. It offers clarity, but often at the cost of peace.

That may be why the deepest thinkers are not always the happiest people. Philosophers, scientists, and great minds have often carried questions heavier than their ability to sleep, while others lived peacefully simply because they never asked those questions in the first place.

And yet, one question remains even more disturbing:

If you had to choose between a happy life built on illusion and a painful life built on truth... which would you choose?

Would you rather be happy because you don't know, or restless because you see reality for what it is?

Perhaps this is why humanity has never reached an agreement on the value of knowledge. Some see it as the path to freedom; others see it as the beginning of lost peace.

**Now it's your turn, dear: Does knowledge make people happier—or more miserable?**

Share your thoughts: Would you choose peace of mind... or peace of conscience? And is the truth really worth the price it demands?
`
    },

 {
      title: "",
      date: "2026-07-8",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/lonly1.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/lonly2.png"
		   ],
      content: `**Is loneliness a feeling... or a place?**

Most people think loneliness simply means being alone.

But psychology tells us something different.

Loneliness isn't measured by how many people are around you. It's measured by the gap between the connections you *wish* you had and the ones you actually experience. That's why someone can live alone for years and feel completely at peace, while another person can be surrounded by family, friends, and constant conversations, yet still feel deeply alone.

What's even more fascinating is that your brain doesn't treat loneliness as "just an emotion."

Neuroscience has shown that social pain activates some of the same brain regions involved in physical pain. In other words, your brain reacts to emotional disconnection as something that genuinely matters for survival. That's why loneliness can literally hurt—it isn't "all in your head." It's a biological signal.

But here's the paradox...

Not every moment of solitude is loneliness.

And not every crowd can make you feel connected.

You can spend hours by yourself, reading a book, walking through a quiet park, listening to music, or simply watching the rain—and feel more alive than ever.

At the same time, you can laugh at a party, answer dozens of messages, post photos online, and still go home with the strange feeling that nobody truly saw you.

Maybe loneliness isn't a place after all.

Maybe it's the feeling of being unseen.

Of speaking without being understood.

Of smiling while silently hoping someone notices you're not okay.

Human beings evolved to survive in groups. For thousands of years, belonging wasn't just comforting—it was essential. Being separated from the tribe often meant danger. Perhaps that's why our brains still treat social isolation as a warning signal, increasing stress hormones and making prolonged loneliness affect both our mental and physical health.

But there's another kind of being alone.

The kind you choose.

The silence after turning off your phone.

The peaceful moments spent with your own thoughts.

The freedom of not needing to perform for anyone.

That isn't loneliness.

That's solitude.

And maybe that's the biggest difference.

**Solitude is a choice.**

**Loneliness is a feeling.**

So perhaps the real question isn't...

*"How many people are around you?"*

It's...

**"How many people make you feel truly seen, understood, and accepted?"**

I'd love to hear your thoughts.

**Do you think loneliness is a feeling, a place... or something we've never quite found the right word for?**
`
    },

	   {
      title: "",
      date: "2026-07-1",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/mp1.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/mp2.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/mp3.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/mp4.png",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/mp5.png"
		   ],
      content: `I have a simple challenge for you.

I'm thinking of a one-digit number.

Don't worry... you'll eventually guess it.

It might take one try...
or five...
or even ten.

But sooner or later, you'll get it.

Now let's make it a little harder.

Instead of one digit, it's a three-digit number.

Suddenly, it's not so easy.

You'll guess wrong.
Again.
And again.

But if I let you keep trying without ever stopping you...

Eventually, you'd find the right number.

Now let's raise the stakes.

Not three digits.

Not ten.

Not a hundred.

Imagine I'm thinking of a sequence that's **one million digits long**.

Your first reaction would probably be:

"That's impossible."

But is it really impossible?

Or does it simply require more time than a human could ever have?

Now forget about numbers.

Imagine a monkey sitting in front of a keyboard.

It can't read.

It can't write.

It has no idea what words or letters even mean.

All it does is press random keys.

Over and over again.

Now don't imagine just one monkey...

Imagine **an infinite number of monkeys**.

And don't imagine them typing for a day.

Or a year.

Or even billions of years.

Imagine them typing forever.

It sounds absurd.

Yet mathematics makes a fascinating claim.

If there are infinitely many monkeys, typing randomly for an infinite amount of time, then every possible sequence of letters will eventually appear.

Somewhere.

At some point.

One monkey would accidentally type an entire Shakespeare play.

Another would type every book ever written.

Another would recreate every scientific paper, every poem, every song, every conversation in human history.

One would even type this very post...

Letter for letter.

Not because the monkey is intelligent.

Not because it understands language.

But because given **infinite random attempts**, every possible arrangement of characters eventually occurs.

This idea is known as **The Infinite Monkey Theorem**.

It doesn't say that monkeys are secretly brilliant.

It doesn't say this would happen quickly.

In fact, the amount of time required is so unimaginably large that the age of our universe isn't even close.

What the theorem really tells us is something much deeper:

**Any event with a non-zero probability—even one so small that it feels impossible—becomes mathematically inevitable if given infinite opportunities.**

Sometimes, what we call "impossible" isn't truly impossible.

It's simply something we don't have enough time to witness.

(keep reading)
.
.
.
.
.
.
.
.
.
.
.
.
.
.
.


**Bonus Post 🎁**

We talked about **The Infinite Monkey Theorem**...

The idea that with infinite random attempts, even the most unlikely event eventually becomes inevitable.

Now imagine someone took that idea...

...and decided to turn it into a sorting algorithm.

Meet **Bogosort**.

Probably the worst sorting algorithm ever invented.

Imagine you have this list:

"[5, 2, 8, 1, 3]"

A normal sorting algorithm compares numbers, moves them into the right positions, and gets smarter with every step.

Bogosort?

It does something completely different.

It simply **shuffles the entire list randomly**.

Then asks one question:

"Is it sorted?"

If the answer is **No**...

It shuffles everything again.

And again.

And again.

It doesn't matter if the list was **one swap away** from being sorted.

It doesn't matter if the previous shuffle was **99% correct**.

It throws everything away and starts over from scratch.

Every.

Single.

Time.

The funny part?

It might sort the list on the **very first shuffle**.

Or it might need thousands...

Millions...

Or an unimaginably large number of attempts.

Every shuffle is treated as a completely new random guess, with no memory of the previous one.

That's exactly why Bogosort is often used as a joke in computer science.

Not because it doesn't work...

But because it relies entirely on luck instead of learning.

In theory, if you let it run forever, it will eventually sort any list.

Just like the infinite monkeys would eventually type Shakespeare.

In practice...

You'll probably grow old waiting. 😄
`
    },

 {
      title: "",
      date: "2026-06-24",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/tickle-brain1.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/tickle-brain.jpg"
		   ],
      content: `Have you ever tried to tickle yourself?

No matter how hard you try, it never works the same way as when someone else does it. You know exactly where you're going to touch, when you're going to touch, and what it will feel like. The result? Little to no ticklish reaction.

This isn't because you're "immune" to your own touch. It's because your brain is incredibly good at predicting the future.

Before your fingers even make contact with your skin, your brain has already created a prediction of the sensation you're about to feel. It knows the timing, the location, the pressure, and the expected outcome. Because the sensation is expected, the brain reduces its response to it.

Scientists believe that tickling depends heavily on unpredictability. When another person tickles you, your brain can't perfectly predict the exact movement, timing, or intensity of the touch. That uncertainty creates a stronger sensory response, often leading to laughter and the familiar feeling of being ticklish.

What's fascinating is that this ability isn't just about tickling. Your brain is constantly filtering out predictable information all day long.

You don't notice the feeling of your clothes on your skin after a few minutes.
You rarely notice the sound of your own breathing.
You can even become unaware of a persistent smell in a room.

Your brain is continuously deciding what deserves attention and what can be ignored.

In a way, the fact that you can't tickle yourself reveals something profound about human perception: we don't experience the world exactly as it is. We experience a version of reality that has already been edited, filtered, and predicted by our brains.

Every second, your brain is making millions of predictions about what will happen next—and most of the time, it's right.

So the next time someone makes you laugh by tickling you, remember:

The real reason isn't their fingers.

It's that, for a brief moment, they managed to surprise one of the most sophisticated prediction machines in the known universe: your brain.`
    },

	  
	   {
      title: "",
      date: "2026-06-17",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/steal1.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/steal2.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/steal3.jpg"
		   ],
      content: `The animal that stole the power of plants

Imagine if you could eat something… and then steal its abilities for yourself.

Eat a bird and gain the power of flight. Eat a fish and breathe underwater. Eat a cheetah and run at its speed.

It sounds like science fiction, right?

But nature actually beat fiction to it by millions of years.

Deep in coastal waters lives a tiny sea slug called Elysia chlorotica. At first glance, it looks more like a floating green leaf than an animal. You might even mistake it for a piece of seaweed drifting with the tide—but the reality is far more unusual.

This creature has one of the strangest survival strategies in the animal kingdom.

When it feeds on certain algae, it doesn’t fully digest them like most animals would. Instead, it carefully retains tiny parts of the algae’s cells called chloroplasts—the structures responsible for photosynthesis in plants, which convert sunlight into energy.

And this is where things get fascinating.

Rather than destroying them, the slug incorporates these chloroplasts into its own body, keeping them alive and functional as if they were still inside a plant.

In simple terms…

This animal “steals” the ability of plants to harness sunlight.

After feeding, it can rely on these borrowed chloroplasts to produce energy from sunlight, almost like it has turned into a hybrid between an animal and a plant.

This process is known as kleptoplasty, literally meaning “stolen plastids.”

And while the word “theft” is used metaphorically, it’s not far from the truth: a living creature is taking a working biological system from another organism and making it function inside its own body.

Scientists continue to study this remarkable sea slug, and every discovery adds another layer to how complex and inventive life on Earth truly is.

Elysia chlorotica exists in a strange space between plant and animal, challenging the clear categories we usually rely on to understand living things.`
    },
 {
      title: "",
      date: "2026-06-11",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/color1.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/color2.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/color3.jpg"
		   ],
      content: `Imagine you are living in a world that feels completely shared… but no one can ever truly prove that you are experiencing the same reality as anyone else.

Not opinions.
Not perspectives.
Something deeper than that.
Something almost unsettling.

Your actual experience of reality itself.

Take something as simple as the color “red.”

We treat it as a fact.
This is red. This is blue. This is green.
We teach children these labels. We test them in school. We correct them when they’re wrong. As if the matter is closed.

But here’s the quiet question that starts to break everything apart:

What if the “red” you see is not the same “red” I see?

Not the name.
Not the wavelength.
But the internal experience—what it actually feels like inside your mind.

Maybe what you experience as “red”
feels to me exactly like what you would call “blue”…
but I learned from childhood that this feeling is called “red,”
so I use the correct word…
without ever knowing that my inner world might be completely different from yours.

And that’s the strange foundation of our reality:

We don’t actually share experiences.
We share agreements about experiences.

Even science, for all its precision, hits a strange wall here.
It can tell you:
“This wavelength corresponds to this color.”
But it cannot tell you:
“This is what that color feels like to a conscious mind.”

Now imagine this scene:

Two people look at the same flower.
Both confidently say: “Red.”

Same word. Same certainty.
But inside their minds…
the experience could be completely different.

And neither of them would ever know.

That’s the unsettling part—not difference itself,
but the fact that the difference is undetectable.

You cannot step into another person’s consciousness.
You cannot compare inner experiences like objects.
There is no “reference point” for what red feels like beyond your own mind.

So a question slowly appears in the background:

If every person carries a slightly different version of reality inside their mind…
how many realities are existing in this very moment, overlapping without ever touching?

Maybe the sky isn’t “blue” in any single universal way.
Maybe it is billions of private blues—
one for every conscious observer.

And yet, life continues normally.
We agree. We disagree. We build societies. We fall in love. We argue about truth…
all while quietly assuming we are seeing the same world.

Maybe the most interesting part isn’t the answer.

It’s the possibility that the world has never been fully shared—
only collectively named.`
    },

	  {
      title: "",
      date: "2026-06-11",
      photos: [
         "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/light2.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/light1.jpg"
		   ],
      content: `You’re not actually seeing anything in real time.

Not even the person standing right in front of you.

What you call “now” is already slightly in the past.

Just a fraction of a second… but still the past.

Think about it.

Light leaves their body…
travels through space…
enters your eyes…
gets processed by your brain…

And only then does your mind confidently tell you:

“This is happening now.”

But it isn’t.

It already happened.

You’re just receiving it a little late.

At a distance of 3 meters, the delay is tiny—almost meaningless.

But stretch the distance…

Look at the Moon: you see it as it was about 1.5 seconds ago.
The Sun: 8 minutes in the past.
The stars: some no longer even exist in reality… only their light is still on its way to you.

It’s like watching a live show
where the performers left the stage long before you saw them.

And here’s the strange part:

It’s not just the universe that is delayed.

It’s your perception of it.

Your brain hides the delay completely.

It doesn’t say: “Warning: this is outdated information.”

Instead, it simply builds a smooth illusion:

“This is reality. Right now.”

As if everything you see is live…
when in fact, it’s always slightly recorded.

Now pause for a second.

If everything you see is already a version of the past…
then where does the real “now” even exist?

Somewhere unreachable.
A point so immediate that even light cannot report it in time.

And here’s where it gets a little uncomfortable:

If your eyes are always living a fraction behind reality…
how often does your mind do the same?

How many times have you judged a moment that was already gone?
How many people have you understood… too late?
How many decisions were made based on an outdated version of the truth?

Maybe the issue is not that light is slow.

Maybe the issue is that we are, too.

Slow to understand.
Slow to update.
Slow to see things as they really are.`
    },

	  {
      title: "",
      date: "2026-06-11",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/memo1.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/memo2.jpg"
		   ],
      content: `You might have memories that never happened.

Not as a metaphor. As a scientific possibility.

Research in cognitive psychology suggests that memory is not a recording device… it’s a reconstruction system.

So imagine this:

Your memory is not a video archive stored somewhere in your brain.
It’s a workshop.

Every time you try to remember something, you are not “playing back” a file.
You are rebuilding it from scratch.

You take a piece from here: your current emotions.
Another piece from there: something someone told you later.
Fill in the gaps: with assumptions about how it “must have happened.”

And suddenly… it feels real. Completely real.

Here’s the disturbing part:

Your brain does not label memories as:
❌ “uncertain”
❌ “reconstructed”
❌ “possibly wrong”

It gives you only one signal:

certainty.

That’s why two people can experience the same event…
and later describe it in completely different ways…
both fully convinced they are right.

Even more unsettling:

You might “remember” entire childhood events…
that are actually built from old photos, repeated family stories, or imagination that got reshaped over time until it felt like lived experience.

Memory doesn’t lie…
but it doesn’t guarantee truth either.

And here’s the real question:

If some of your memories are flexible like this…

how many of your current beliefs are built on a past that may not be as accurate as you think?

How many times have you said:

“I am like this because I went through that.”

…when “that” might not be exactly how you remember it?

The most dangerous part is not that memory is unreliable.

It’s that it feels absolutely confident while being wrong.

So the question isn’t:

Can you have false memories?

The real question is:

How many versions of your past are you living with… without ever knowing they never actually happened?`
    },

	  
 {
      title: "",
      date: "2026-06-10",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/tomo.jpg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/tomo1.jpg",
		  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/tomo2.png"
		   ],
      content: `⚠️ Spoiler Warning ⚠️

There is a good chance you won't understand what I'm about to say.

You may think it's confusing. You may feel like nothing is clear.

That's okay.

When the time comes and you experience the story yourself, the pieces will slowly fall into place, and you'll finally see the bigger picture.






What is right? What is wrong?

Sounds like an easy question, haa? but naah!!!

One day, Yuichi thought he had four loyal friends by his side. The next, he discovered that one of them had betrayed the group and dragged everyone into a debt bigger than any of them could bear.

Why?

Who did it?

Was it greed? Jealousy? Revenge? Or something else entirely?

The problem is that there is never a simple answer.

Everyone has a motive. Everyone has secrets. Everyone lies. Yet at the same time, everyone seems to genuinely value their friendship.

And that's where the nightmare begins.

The challenges don't stop after the first game. In fact, that is only the beginning. The "Tomodachi Game" is much bigger than anyone realizes at first. Every game reveals another secret, another betrayal, another hidden truth. Every answer creates even more questions.

Just when you think you've figured out who the villain is, the story turns everything upside down.

Again.

And again.

And again.

You start questioning every character. Every action. Every friendship. Every promise.

Who was the good guy from the beginning?

Who was truly innocent?

Who was the real friend?

Who was only pretending?

No matter how much information you gather, the story keeps showing you a bigger picture hidden behind the one you thought was complete.

There are twists everywhere. Events that seemed meaningless suddenly become important. Conversations you forgot about return with a completely different meaning. Things were happening in the background the entire time, and you never even noticed.

But perhaps the biggest question isn't who betrayed whom.

It's this:

When did all of this really start?

The answer is far more shocking than you might expect.

Who initiated it?

Who set everything into motion?

Who was pulling the strings from the shadows?

What we are sure about is that all of its started with:
What is right? What is wrong?`
    },

{
      title: "",
      date: "2025-06-03",
      photos: [
         "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/stupid3.jpeg",
       "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/stupid1.jpeg",
       "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/stupid2.jpeg"
      ],
      content: `What is more dangerous to a person: stupidity or overconfidence?

This isn't just a random philosophical question. It's one of those questions that can completely change the way you see the people around you.

Let's start with stupidity.

Few things are more frustrating than someone who refuses to understand the simplest things, repeats the same mistakes over and over, and creates problems where none should exist. Stupidity doesn't only affect the person who has it—it drains everyone around them. It wastes time, energy, opportunities, and sometimes causes damage that can't be undone.

What's even more frustrating is that some people aren't just uninformed; they actively resist learning. They reject facts, ignore advice, and continue making the same poor decisions while expecting different results.

Yet despite all of that, stupidity has its limits.

A stupid person may eventually realize they don't know enough. They may ask for help, seek guidance, or hesitate before making a major decision.

But then comes overconfidence.

And this is where things get really interesting.

Imagine someone who is completely wrong, yet speaks as if they possess absolute truth. Someone who never doubts themselves, never listens, never questions their assumptions, and treats every disagreement as a personal attack.

Overconfidence gives people the ability to walk straight into disaster while believing they're heading toward success.

Stupidity may cause a bad decision.

Overconfidence may convince hundreds of other people to follow that bad decision.

Stupidity is dangerous because it lacks understanding.

Overconfidence is dangerous because it lacks self-doubt.

A stupid person can become a problem.

An overconfident person can become a catastrophe.

But there is another side to the argument.

Some would say that overconfidence, at least, comes with ambition, courage, and the willingness to take action. Stupidity, on the other hand, can be the root cause of failure, poor judgment, and unnecessary mistakes from the very beginning. According to this view, most disasters start with ignorance, not confidence.

So the question remains:

Who would you rather avoid?

A stupid person who doesn't understand what's happening around them?

Or an overconfident person who believes they can never be wrong?

Which one is more dangerous to society?

Which one is more frustrating to deal with?

And perhaps the most controversial question of all:

Is overconfidence simply a more sophisticated form of stupidity?
`
    },

{
      title: "",
      date: "2025-06-02",
      photos: [
         "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/emu1.jpeg",
       "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/emu.jpeg",
       "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/emu3.jpeg"
      ],
      content: `In 1932, Australia declared war.

Not against another country.

But against birds.

This is the story of the Great Emu War — one of the strangest “military operations” in modern history.

After World War I, Australian farmers were struggling. Wheat fields were being destroyed, and tens of thousands of emus — large, fast, flightless birds — migrated into farmland looking for food. The damage was so severe that the government decided to intervene using soldiers armed with machine guns.

Yes, machine guns versus emus.

At first, it sounded like a serious military operation. Soldiers arrived, set up positions, and attempted to take down the birds. But the emus had something the army didn’t expect: speed, unpredictability, and surprisingly smart group behavior.

They scattered in small groups, making them extremely hard to hit. Even when soldiers opened fire, the birds often escaped with minimal losses. Reports from the time even describe machines breaking down and ammunition being wasted with little success.

The result was unexpected and almost unbelievable: the emus kept winning. The military struggled to achieve results, and eventually the operation was called off.

Officially, the emus were declared “too efficient” to fight in that way.

What makes this story so fascinating is not just its humor, but what it reveals about human expectations versus nature. A highly organized military force, equipped with advanced weapons for its time, struggled against a population of birds simply trying to survive in their environment.

Today, the Great Emu War is remembered as a historical curiosity, but also as a reminder that intelligence, adaptation, and survival strategies don’t always come from where we expect them.

Sometimes history isn’t just written by humans.

Sometimes… it’s written by emus.
`
    },




  {
      title: "",
      date: "2026-05-27",
      photos: [
       "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/d1.jpeg",
       "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/d2.jpeg",
       "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/d3.jpeg"
        ],
      content: `Imagine waking up every day knowing your entire purpose is to lose.

Not because you’re weak. Not because you failed. But because the world already decided your role long before you were even conscious enough to question it.

That’s the world of Go! Go! Loser Ranger! — and that’s the life of Fighter D.

Thirteen years ago, monsters invaded Earth. Humanity was supposed to be on the edge of extinction… until the heroic Ranger squad appeared and crushed them. That’s the story everyone knows. That’s what the world believes.

But the truth is very different.

The war actually ended in just one year.

The monsters didn’t disappear — they were kept alive. Controlled. Recycled into a system where every Sunday, the same “battle” takes place again and again. A staged event called the Sunday Battle, broadcast to the public like entertainment.

The heroes win every week. The monsters lose every week. And the audience cheers, never questioning why the story never changes.

Fighter D is one of those monsters.

At first, he doesn’t think too deeply about it. Survival is enough. Just play your role, take your defeat, and live to see another Sunday.

But over time, something breaks inside him.

Because if your life is just a performance… if your pain is scripted… then what does any of it mean?

So D changes. He stops accepting the role of the “background monster.” He decides to fight back against the Rangers — the so-called heroes who built this system on lies.

That becomes his new purpose: revenge.

But even revenge doesn’t stay simple.

He finds an organization that claims to be fighting for monsters like him. For freedom. For justice. For ending the Rangers’ control. For a moment, it feels like he finally belongs somewhere — like his struggle has meaning again.

But every answer he finds comes with another layer of truth.

And slowly, everything he believed starts to collapse.

Because the world isn’t just divided into heroes and villains. It’s divided into roles. Scripts. Masks.

Even the rebellion might just be another part of the performance.

And then comes the hardest realization of all:

Maybe he was never a “chosen fighter,” or a “hero of monsters,” or even a “rebellion leader.”

Maybe he was just created to fill a space in someone else’s story.

So now the question changes completely.

Not “Who is my enemy?”
Not “How do I win?”

But:

“If my whole existence is part of a script… what happens when I stop following it?”
“If my whole life was written for me… what am I even supposed to be?”

And that’s where Fighter D is now.

No longer just a monster. No longer just a rebel.

Something in between — something unpredictable.

If the world insists on treating him like a villain…

then maybe becoming the villain is the only way to finally become real.`
    },




    {
      title: "",
      date: "2026-05-27",
      photos: [
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/banana1.jpeg",
        "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/banana2.jpeg"
         ],
      content: `🍌 Bananas are technically radioactive… and that’s actually a real scientific fact. ☢️😳

Every banana contains potassium, which your body needs to survive.
But here’s the weird part: a tiny amount of that potassium is a radioactive isotope called Potassium-40.

So yes… every time you eat a banana, you’re exposing yourself to a microscopic amount of radiation.
Congratulations, your snack is basically a tiny edible science experiment. 😂

Scientists even have something called the “Banana Equivalent Dose” 🍌
It’s an actual joking measurement used to explain small amounts of radiation to people.
One banana gives you about 0.1 microsieverts of radiation — which is EXTREMELY tiny.

For comparison:
✈️ A flight gives you WAY more radiation because of cosmic rays.
📱 Your phone? Not radioactive.
🏥 A chest X-ray? Around 1,000 bananas worth of radiation.

And before anyone panics:
Bananas are completely safe. Your body naturally regulates potassium, so you don’t become a walking nuclear reactor after breakfast 😭

In fact, you’d need to eat around 10 million bananas at once for the radiation to become dangerous…
and honestly, surviving 10 million bananas would already be impossible. 💀🍌

So next time someone says they’re eating healthy, remind them they’re also consuming radioactive fruit. 🤝`
    },


 {
      title: "",
      date: "2026-05-20",
      photos: [
  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/rec1.jpeg",
  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/rec2.jpeg",
  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/rec3.jpeg",
  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/rec4.jpeg"
],
      content: `Have you ever stood between two mirrors facing each other?
You see yourself repeated infinitely:
an image inside an image inside another image, stretching forever into the distance.
That strange effect is actually a perfect example of something called Recursion.
Recursion is the idea that something can contain a smaller version of itself.
And once you notice it, you start seeing it everywhere.
A tree branch grows smaller branches, and those branches grow even smaller ones with the same shape.
A coastline seen from space often looks similar when zoomed in closer.
Even stories sometimes use recursion:
a story about someone telling a story about someone else telling a story.
Nature seems obsessed with repeating patterns.
What makes recursion fascinating is that complexity can emerge from very simple rules repeated again and again.
Now here’s where programming enters the picture.
Programmers discovered that problems can also be solved this way.
Instead of solving one huge problem directly, a computer can break it into smaller versions of the same problem until it becomes simple enough to handle.
Imagine searching through thousands of folders on your computer.
Each folder may contain smaller folders, and each of those contains more folders.
A recursive program handles this naturally:
“Open a folder, then repeat the same process inside every smaller folder.”
The same idea powers:
* search engines,
* artificial intelligence,
* fractal graphics,
* game systems,
* and many modern algorithms.
One of the most interesting examples is something called a fractal.
A fractal is a shape where every tiny part resembles the whole shape itself.
Some fractals can become infinitely detailed no matter how much you zoom in.
What’s shocking is that many natural objects behave similarly:
clouds, mountains, lightning, rivers, even broccoli.
All from repetition.
Recursion teaches a surprisingly deep idea:
sometimes enormous complexity is not created by complicated rules…
but by simple patterns repeating themselves endlessly.`
    },

      {
      title: "",
      date: "2026-05-13",
      photos: [
	  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/memo1.jpeg",
	  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/memo2.jpeg",
	  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/memo3.jpeg"
	],
      content: `Can memories actually be transferred between living beings?
It sounds like science fiction, but several real experiments pushed scientists to seriously explore the idea.

The Worm Experiments, in the 1960s, researcher James McConnell conducted unusual experiments on flatworms called: Planaria
He trained the worms to react fearfully to light by pairing light with mild electric shocks. Eventually, the worms “learned” the response.

Then came the controversial part.
The trained worms were fed to untrained worms.
McConnell claimed that the new worms learned the behavior faster than normal, as if some form of memory had been biologically transferred.
The scientific community was divided:
Some believed memory-related molecules might exist.
Others argued the experiments were inconsistent and difficult to reproduce reliably.

Where Is Memory Stored? the traditional explanation says memories are stored through:
strengthened neural connections,
and changes in brain circuitry.

This concept is known as:
Synaptic Plasticity
But newer research has raised another possibility:
What if memories also leave biological traces inside cells themselves?
This is where scientists became interested in:
RNA — the molecule responsible for carrying cellular instructions.

The Sea Creature Study ,In 2018, researchers from University of California, Los Angeles studied a sea slug called: Aplysia

This animal is commonly used in neuroscience because of its relatively simple nervous system.
Scientists extracted RNA from trained sea slugs that had learned a defensive reaction, then injected that RNA into untrained slugs.
The surprising result was that the untrained slugs began showing a similar defensive response, almost as if they had inherited part of the memory.

However, scientists were careful with their conclusions:
They did not claim that full memories were transferred.

Instead, the RNA may have transferred:

a biological state,
a neural sensitivity,
or cellular changes linked to learning.



Why Is This Still Controversial?
Because human memory is far more complex than simple reflexes.
Our memories involve:
emotions,
awareness,
identity,
perception,
and consciousness.

There is currently no evidence that complete human memories can be transferred from one person to another.

But these experiments suggest something fascinating:
learning may leave biological signatures deeper than we once thought.

The Big Question , If memories someday prove to have a transferable biological code, it could completely change our understanding of:
learning,
trauma,
neurological diseases,
and even human identity itself.

The future question may not be:
“What do you remember?”
but instead:
“Where did that memory originally come from?”`
    },

      {
      title: "",
      date: "2026-05-06",
      photos: [
  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/ape1.jpeg",
  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/ape2.jpeg",
  "https://cdn.jsdelivr.net/gh/bw3123/our-treasure@main/pics/ape3.jpeg"
],
      content: `At first glance, the name “Ngogo Chimpanzee War” sounds almost like a dark joke… but the reality is far more brutal.
Competition has always been part of survival — a defining trait of living beings. But how far can it go?
In 2015, in Ngogo within Kibale National Park, western Uganda, a dramatic shift in power ignited what can only be described as a civil war among chimpanzees.
This is not unprecedented… not unprecedented at all (remember this point ✌️).
 A massive community of around 200 individuals split into two factions: a western group and a central group.
Scientists suggest several possible causes behind this violent division:
* The unusually large group size, which may have exceeded the natural limits for maintaining social bonds
* The loss of key “social bridge” males in 2014, who once connected different subgroups
* A change in leadership, with the rise of a new dominant alpha male
* A respiratory disease outbreak in 2017 that killed important members and destabilized the group
The conflict has been devastating:
28 individuals confirmed dead — including 19 infants and 9 adult males from the central group.
Around 14 more males disappeared, and are also believed to have been killed.
Currently, the balance seems to favor the western faction — driven by higher aggression, precise planning, and calculated strategies — suggesting they may soon eliminate the rival group’s males entirely.

Events like this are incredibly rare, estimated to occur once every 300–500 years. Yet astonishingly, this is the second recorded case in just the past 50 years (✌️).
The first was in 1974 — the famous “Gombe Chimpanzee War,” also known as the Four-Year War — where chimpanzees split into two groups. The northern faction used calculated tactics and strategic ambushes to systematically eliminate the rival males.where chimpanzees split into two groups: one remained in the north, while the other — made up of 7 males, along with females and infants — moved toward the central territory.
The northern faction proved highly tactical, using coordinated strategies and ambushes to systematically eliminate the rival males.

While competition in nature is normal, events like these have completely reshaped how we see chimpanzees. Once viewed as peaceful and gentle creatures, they reveal a darker side — one driven by organized violence, strategy, and something that eerily resembles political conflict.
Nature is not always as innocent as it seems.`
    },

  ]
};

// ====================================================
// STARS
// ====================================================
(function() {
  const c = document.getElementById('stars');
  for (let i = 0; i < 120; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;opacity:${Math.random()*0.7+0.1};--dur:${2+Math.random()*4}s;--delay:-${Math.random()*5}s;width:${Math.random()<0.7?1:2}px;height:${Math.random()<0.7?1:2}px`;
    c.appendChild(s);
  }
})();

// ====================================================
// PAGE SWITCH
// ====================================================
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');

  const nav = document.getElementById('main-nav');
  const tabMain = document.getElementById('tab-main');
  const tabWed = document.getElementById('tab-wed');
  const tabTasks = document.getElementById('tab-tasks');
  const tabMovies = document.getElementById('tab-movies');

  tabMain.className = 'nav-tab';
  tabWed.className = 'nav-tab';
  tabTasks.className = 'nav-tab';
  tabMovies.className = 'nav-tab';

  if (name === 'wednesday') {
    nav.classList.add('wed-mode');
    tabWed.className = 'nav-tab active-wed';
  }
  else if (name === 'main') {
    nav.classList.remove('wed-mode');
    tabMain.className = 'nav-tab active-main';
  }
    else if (name === 'tasks') {

      if (authInProgress) return;

      nav.classList.remove('wed-mode');
      tabTasks.className = 'nav-tab active-main';



      ensureTasksLoaded();
    }


    else if (name === 'movies') {

      if (authInProgress) return;

      nav.classList.remove('wed-mode');
      tabMovies.className = 'nav-tab active-main';



      setTimeout(() => ensureMoviesLoaded(), 0);
    }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ====================================================
// DONT KNOW
// ====================================================
function wrapMixedText(text) {
  return text
    .split('\n')
    .map(line => {
      const isArabic = /[\u0600-\u06FF]/.test(line);
      const dir = isArabic ? 'rtl' : 'ltr';
      return `<div dir="${dir}" style="margin-bottom:6px;">${line}</div>`;
    })
    .join('');
}



// ====================================================
// RENDER POSTS
// ====================================================
function formatDate(d) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const [y, m, day] = d.split('-');
  return `${months[+m-1]} ${+day}, ${y}`;
}

function renderPosts(posts, containerId, isWed) {
  const container = document.getElementById(containerId);
  const line = container.querySelector('.timeline-line');
  container.innerHTML = '';
  if (line) container.appendChild(line);

  if (posts.length === 0) {
    const el = document.createElement('div');
    el.className = 'no-posts';
    el.textContent = 'No posts found';
    container.appendChild(el);
    return;
  }

  posts.forEach((post, i) => {
    const row = document.createElement('div');
    row.className = 'post-row';

    const dot = document.createElement('div');
    dot.className = 'timeline-dot';
    row.appendChild(dot);

    const card = document.createElement('div');
    card.className = 'post-card' + (isWed ? ' wed-card' : '');
    card.onclick = () => openModal(post, isWed);

    if (post.photos && post.photos.length) {
      card.innerHTML += `
        <div class="card-img">
          ${post.photos[0].includes('youtube.com') || post.photos[0].includes('youtu.be')
			  ? `<img src="https://img.youtube.com/vi/${
			      post.photos[0].includes('watch?v=')
			        ? post.photos[0].split('watch?v=')[1].split('&')[0]
			        : post.photos[0].split('youtu.be/')[1].split('?')[0]
			    }/hqdefault.jpg" alt="" loading="lazy" />`
			  : post.photos[0].toLowerCase().split('?')[0].endsWith('.mp4')
			    ? `<video muted playsinline preload="metadata">
			         <source src="${post.photos[0]}" type="video/mp4">
			       </video>`
			    : `<img src="${post.photos[0]}" alt="" loading="lazy" />`
			}

          <div class="card-img-overlay"></div>
          ${post.photos.length > 1 ? `<span class="${isWed ? 'photo-count wed-photo-count' : 'photo-count'}">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>
            ${post.photos.length}
          </span>` : ''}
        </div>`;
    }

    card.innerHTML += `
      <div class="card-body">
        <div class="card-date">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          ${formatDate(post.date)}
        </div>
        <div class="card-title">${post.title}</div>
        <div class="card-excerpt">${post.content.slice(0, 200)}...</div>
      </div>`;

    row.appendChild(card);
    container.appendChild(row);

    // Intersection observer for stagger
    setTimeout(() => {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.disconnect(); } });
      }, { threshold: 0.1 });
      obs.observe(row);
    }, i * 80);
  });
}

// ====================================================
// FILTER
// ====================================================
let filtered = { main: [...POSTS.main], wed: [...POSTS.wednesday] };

function filterPosts(type) {
  const isWed = type === 'wed';
  const searchVal = document.getElementById(type + '-search-input').value.toLowerCase();
  const from = document.getElementById(type + '-date-from').value;
  const to = document.getElementById(type + '-date-to').value;

  const clearBtn = document.getElementById(type + '-clear');
  clearBtn.style.display = searchVal ? 'block' : 'none';

  const source = isWed ? POSTS.wednesday : POSTS.main;
  filtered[type] = source.filter(p => {
    if (searchVal && !p.title.toLowerCase().includes(searchVal) && !p.content.toLowerCase().includes(searchVal)) return false;
    if (from && p.date < from) return false;
    if (to && p.date > to) return false;
    return true;
  });

  renderPosts(filtered[type], isWed ? 'timeline-wed' : 'timeline-main', isWed);
}

function clearSearch(type) {
  document.getElementById(type + '-search-input').value = '';
  filterPosts(type);
}

// ====================================================
// MODAL & CAROUSEL
// ====================================================
let carouselIdx = 0;
let carouselPhotos = [];
let isWedModal = false;

function openModal(post, isWed) {
  isWedModal = isWed;
  const modal = document.getElementById('modal-box');
  const closeBtn = document.getElementById('modal-close-btn');
  modal.className = 'modal' + (isWed ? ' wed-modal' : '');
  closeBtn.className = 'modal-close' + (isWed ? ' wed-modal-close' : '');

  document.getElementById('modal-date').innerHTML = `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
    ${formatDate(post.date)}`;
  document.getElementById('modal-title').textContent = post.title;
  document.getElementById('modal-content').innerHTML = wrapMixedText(post.content);

  // Carousel
  carouselPhotos = post.photos || [];
  carouselIdx = 0;
  buildCarousel(isWed);

  document.getElementById('modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function buildCarousel(isWed) {
  const track = document.getElementById('carousel-track');
  const dots = document.getElementById('carousel-dots');
  const prev = document.getElementById('carousel-prev');
  const next = document.getElementById('carousel-next');

  prev.className = 'carousel-btn prev' + (isWed ? ' wed-carousel-btn' : '');
  next.className = 'carousel-btn next' + (isWed ? ' wed-carousel-btn' : '');

	track.innerHTML = carouselPhotos.map(p => `
	  <div class="carousel-slide">
		${(() => {

  // MP4
  if (p.endsWith(".mp4")) {
    return `
      <video
        controls
        playsinline
        style="width:100%;height:100%;object-fit:contain;background:#000;">
        <source src="${p}" type="video/mp4">
      </video>
    `;
  }

  // YouTube
  if (p.includes("youtube.com") || p.includes("youtu.be")) {

    let id = "";

    if (p.includes("watch?v=")) {
      id = p.split("watch?v=")[1].split("&")[0];
    } else if (p.includes("youtu.be/")) {
      id = p.split("youtu.be/")[1].split("?")[0];
    }

    return `
      <iframe
        width="100%"
        height="100%"
        src="https://www.youtube.com/embed/${id}"
        frameborder="0"
        allowfullscreen
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture">
      </iframe>
    `;
  }

  // Image
  return `<img src="${p}" alt="">`;

})()}
	  </div>
	`).join('');

  dots.innerHTML = carouselPhotos.map((_, i) => `
    <button class="carousel-dot${isWed?' wed-carousel-dot':''}${i===0?' active':''}" onclick="carouselGo(${i})"></button>
  `).join('');

  prev.style.display = carouselPhotos.length > 1 ? 'flex' : 'none';
  next.style.display = carouselPhotos.length > 1 ? 'flex' : 'none';
  dots.style.display = carouselPhotos.length > 1 ? 'flex' : 'none';

  document.getElementById('modal-carousel').style.display = carouselPhotos.length ? 'block' : 'none';
  updateCarousel();
}

function updateCarousel() {
  document.getElementById('carousel-track').style.transform = `translateX(-${carouselIdx * 100}%)`;
  document.querySelectorAll('.carousel-dot').forEach((d, i) => {
    d.classList.toggle('active', i === carouselIdx);
  });
}

function carouselPrev() { carouselIdx = (carouselIdx - 1 + carouselPhotos.length) % carouselPhotos.length; updateCarousel(); }
function carouselNext() { carouselIdx = (carouselIdx + 1) % carouselPhotos.length; updateCarousel(); }
function carouselGo(i) { carouselIdx = i; updateCarousel(); }

function closeModal(e) {
  if (e && e.target !== document.getElementById('modal') && !e.target.classList.contains('modal-close')) return;
  document.getElementById('modal').classList.remove('open');
  document.body.style.overflow = '';
}

// Keyboard nav
document.addEventListener('keydown', e => {
  if (!document.getElementById('modal').classList.contains('open')) return;
  if (e.key === 'Escape') closeModal({target: document.getElementById('modal')});
  if (e.key === 'ArrowLeft') carouselPrev();
  if (e.key === 'ArrowRight') carouselNext();
});

// ====================================================
// COUNTDOWN
// ====================================================
function getNextWed() {
  const now = new Date();
  const target = new Date(now);
  target.setHours(12, 0, 0, 0);
  const day = now.getDay();
  let diff = (3 - day + 7) % 7;
  if (diff === 0 && now >= target) diff = 7;
  target.setDate(target.getDate() + diff);
  return target;
}

function pad(n) { return String(n).padStart(2, '0'); }

function updateCountdown() {
  const diff = Math.max(0, getNextWed() - new Date());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  const ids = ['cd-days','cd-hours','cd-mins','cd-secs'];
  const vals = [d, h, m, s];
  ids.forEach((id, i) => {
    const el = document.getElementById(id);
    const newVal = pad(vals[i]);
    if (el.textContent !== newVal) {
      el.style.animation = 'none';
      el.offsetHeight; // reflow
      el.style.animation = '';
      el.textContent = newVal;
    }
  });
}

setInterval(updateCountdown, 1000);
updateCountdown();

// ====================================================
// INIT
// ====================================================
renderPosts(POSTS.main, 'timeline-main', false);
renderPosts(POSTS.wednesday, 'timeline-wed', true);


updateToggleUI('task', 'all');
updateToggleUI('movie', 'all');

//
//function checkMoviesPassword() {
//  const pw = prompt("Enter password for Movies:");
//
//  if (!pw) return false;
//
//  if (pw === "batrnan") {
//    const expiry = Date.now() + 24 * 60 * 60 * 1000;
//    localStorage.setItem("moviesUnlockedUntil", expiry);
//
//    ensureMoviesLoaded();
//    showPage('movies'); // ✅ ADD THIS
//  } else {
//    alert("Wrong password ❌");
//    return false;
//  }
//}
let pendingUnlock = null;

function openPasswordModal(type) {
  pendingUnlock = type;

  document.getElementById("password-title").textContent =
    "Enter Password";

  document.getElementById("password-input").value = "";
  document.getElementById("password-modal").classList.remove("hidden");
}

function closePasswordModal() {
  if (!isUnlocked("siteUnlockedUntil")) return;

  document.getElementById("password-modal").classList.add("hidden");
  pendingUnlock = null;
}

function submitPassword() {
  const pw = document.getElementById("password-input").value;

  if (!pw) return;

  if (pw === "batrnan") {
    const expiry = Date.now() + 24 * 60 * 60 * 1000;

      localStorage.setItem("siteUnlockedUntil", expiry);

      closePasswordModal();
  } else {
    alert("Wrong password ❌");
  }
}


//
//function checkTasksPassword() {
//  const pw = prompt("Enter password for Tasks:");
//
//  if (!pw) return false;
//
//  if (pw === "batrnan") {
//    const expiry = Date.now() + 24 * 60 * 60 * 1000;
//    localStorage.setItem("tasksUnlockedUntil", expiry);
//
//    ensureTasksLoaded();
//    showPage('tasks'); // ✅ ADD THIS
//  } else {
//    alert("Wrong password ❌");
//    return false;
//  }
//}
//


	/* ONE PIECE ROTATOR */

const onePieceSlides =
  document.querySelectorAll(".onepiece-slide");

let onePieceIndex = 0;

setInterval(() => {

  onePieceSlides[onePieceIndex]
    .classList.remove("active");

  onePieceIndex =
    (onePieceIndex + 1) % onePieceSlides.length;

  onePieceSlides[onePieceIndex]
    .classList.add("active");

}, 4000);


function setTaskFilter(type) {
  taskFilter = type;
  updateToggleUI('task', type);
  renderTasks();
}

function setMovieFilter(type) {
  movieFilter = type;
  updateToggleUI('movie', type);
  renderMovies();
}

function updateToggleUI(type, value) {
  const map = {
    task: 'task-toggle',
    movie: 'movie-toggle'
  };

  const container = document.getElementById(map[type]);
  if (!container) return;

  container.querySelectorAll('button').forEach(btn => {
    btn.classList.remove('active');
  });

  if (value === 'all') container.children[0].classList.add('active');
  if (value === 'pending') container.children[1].classList.add('active');
  if (value === 'done') container.children[2].classList.add('active');
}


function chooseRandomMovie() {
  const unwatched = movies.filter(m => !m.watched);

  if (unwatched.length === 0) {
    const el = document.getElementById("movie-suggestion");
    el.textContent = "🎉 No unwatched movies!";
    return;
  }

  const random = unwatched[Math.floor(Math.random() * unwatched.length)];

  const el = document.getElementById("movie-suggestion");

  el.style.transform = "scale(0.95)";
  el.style.opacity = "0.5";

  setTimeout(() => {
    el.textContent = "🎬 Watch next: " + random.title;

    el.style.transform = "scale(1)";
    el.style.opacity = "1";
  }, 120);
}


function isUnlocked(key) {
  const value = localStorage.getItem(key);
  if (!value) return false;

  const expiry = Number(value);
  return Date.now() < expiry;
}
window.addEventListener("load", () => {
  if (!isUnlocked("siteUnlockedUntil")) {
    openPasswordModal("site");
  }
});
