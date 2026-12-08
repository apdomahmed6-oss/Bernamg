const KEY="my-vocab-v1";let words=load(),current=null,quizList=[],quizIndex=0,quizScore=0;
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return[]}}
function save(){localStorage.setItem(KEY,JSON.stringify(words));renderHome();renderLibrary()}
function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function today(){return new Date().toISOString().slice(0,10)}
function due(w){return !w.nextReview||w.nextReview<=today()}
function show(tab){document.querySelectorAll(".view").forEach(x=>x.classList.add("hidden"));document.getElementById(tab).classList.remove("hidden");document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.tab===tab));if(tab==="review")renderReview();if(tab==="library")renderLibrary()}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>show(b.dataset.tab));document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>show(b.dataset.go));
function renderHome(){document.getElementById("totalCount").textContent=words.length;document.getElementById("dueCount").textContent=words.filter(due).length;document.getElementById("deckCount").textContent=new Set(words.map(w=>w.deck||"General English")).size}
function speak(t){if(!("speechSynthesis"in window)){alert("النطق الصوتي غير متاح في هذا المتصفح");return}speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang="en-US";speechSynthesis.speak(u)}
document.getElementById("speakWord").onclick=()=>speak(document.getElementById("word").value);
document.getElementById("saveWord").onclick=async()=>{let word=document.getElementById("word").value.trim(),meaning=document.getElementById("meaning").value.trim();if(!word||!meaning){alert("اكتب الكلمة ومعناها أولًا");return}let file=document.getElementById("image").files[0],image=file?await fileToData(file):"";words.push({id:id(),word,meaning,example:document.getElementById("example").value.trim(),deck:document.getElementById("deck").value.trim()||"General English",image,created:today(),nextReview:today(),interval:0,ease:2.5,reps:0});save();["word","meaning","example","image"].forEach(x=>document.getElementById(x).value="");alert("تم حفظ الكلمة");show("library")};
function fileToData(f){return new Promise((res,rej)=>{let r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f)})}
function renderReview(){let area=document.getElementById("reviewArea"),dueWords=words.filter(due);if(!dueWords.length){area.innerHTML="<p>أحسنت! لا توجد كلمات مستحقة للمراجعة الآن.</p>";return}current=dueWords[Math.floor(Math.random()*dueWords.length)];area.innerHTML=`<div class="word">${esc(current.word)}</div><div style="text-align:center"><button id="showAnswer" class="primary">إظهار الإجابة</button></div><div id="answer" class="answer hidden"><div class="meaning">${esc(current.meaning)}</div>${current.example?`<p class="ltr">${esc(current.example)}</p>`:""}${current.image?`<img class="preview" src="${current.image}">`:""}<div class="actions" style="justify-content:center"><button id="sayIt">🔊 النطق</button></div><p class="muted">قيّم مدى سهولة تذكرك للكلمة:</p><div class="grade"><button class="danger" data-grade="0">Again<br>نسيت</button><button data-grade="1">Hard<br>صعبة</button><button class="primary" data-grade="2">Good<br>جيدة</button><button class="good" data-grade="3">Easy<br>سهلة</button></div></div>`;document.getElementById("showAnswer").onclick=()=>document.getElementById("answer").classList.remove("hidden");document.getElementById("sayIt").onclick=()=>speak(current.word);area.querySelectorAll("[data-grade]").forEach(b=>b.onclick=()=>grade(+b.dataset.grade))}
function grade(g){let w=current;if(g===0){w.interval=0;w.reps=0;w.nextReview=addDays(0)}else{let factor=[0,1.2,1.0,1.3][g];if(w.reps===0)w.interval=g===3?4:1;else if(w.reps===1)w.interval=g===3?6:3;else w.interval=Math.max(1,Math.round(w.interval*w.ease*factor));w.reps++;if(g===1)w.ease=Math.max(1.3,w.ease-.15);if(g===3)w.ease=Math.min(3,w.ease+.1);w.nextReview=addDays(w.interval)}save();renderReview()}
function addDays(n){let d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
function renderLibrary(){let decks=[...new Set(words.map(w=>w.deck||"General English"))],sel=document.getElementById("deckFilter"),old=sel.value;sel.innerHTML='<option value="">كل المجموعات</option>'+decks.map(d=>`<option>${esc(d)}</option>`).join("");sel.value=decks.includes(old)?old:"";let list=words.filter(w=>!sel.value||w.deck===sel.value);document.getElementById("wordList").innerHTML=list.length?list.map(w=>`<div class="wordrow"><div><b class="ltr">${esc(w.word)}</b> — ${esc(w.meaning)}<div class="muted">${esc(w.deck)} · المراجعة: ${w.nextReview||"اليوم"}</div></div><button data-del="${w.id}">حذف</button></div>`).join(""):"<p class='muted'>لا توجد كلمات في هذه المجموعة.</p>";document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(confirm("هل تريد حذف الكلمة؟")){words=words.filter(w=>w.id!==b.dataset.del);save()}})}
document.getElementById("deckFilter").onchange=renderLibrary;
document.getElementById("startQuiz").onclick=()=>{quizList=[...words].sort(()=>Math.random()-.5).slice(0,Math.min(10,words.length));quizIndex=0;quizScore=0;quizNext()};
function quizNext(){let a=document.getElementById("quizArea");if(!quizList.length){a.innerHTML="<p>أضف كلمات أولًا لبدء الاختبار.</p>";return}if(quizIndex>=quizList.length){a.innerHTML=`<h3>انتهى الاختبار!</h3><p>نتيجتك: ${quizScore} من ${quizList.length}</p><button class="primary" id="againQuiz">اختبار جديد</button>`;document.getElementById("againQuiz").onclick=()=>document.getElementById("startQuiz").click();return}let w=quizList[quizIndex];a.innerHTML=`<p>السؤال ${quizIndex+1} من ${quizList.length}</p><div class="meaning">${esc(w.meaning)}</div><label>اكتب الكلمة بالإنجليزية</label><input id="quizAnswer" class="ltr" autocomplete="off"><div class="actions"><button class="primary" id="checkQuiz">تحقق</button></div><div id="quizFeedback"></div>`;let inp=document.getElementById("quizAnswer");inp.focus();document.getElementById("checkQuiz").onclick=()=>{let ok=inp.value.trim().toLowerCase()===w.word.toLowerCase(),f=document.getElementById("quizFeedback");if(ok)quizScore++;f.innerHTML=`<p class="${ok?"good":"danger"}" style="padding:10px;border-radius:8px">${ok?"إجابة صحيحة!":"الإجابة الصحيحة: "+esc(w.word)}</p><button class="primary" id="nextQuiz">التالي</button>`;document.getElementById("nextQuiz").onclick=()=>{quizIndex++;quizNext()}}}
document.getElementById("importCsv").onclick=async()=>{let f=document.getElementById("csvFile").files[0];if(!f){alert("اختر ملف CSV");return}let rows=(await f.text()).replace(/^\uFEFF/,"").split(/\r?\n/).filter(Boolean);let added=0;rows.forEach((line,i)=>{if(i===0&&line.toLowerCase().includes("word"))return;let c=line.split(",").map(x=>x.trim().replace(/^"|"$/g,""));if(c[0]&&c[1]){words.push({id:id(),word:c[0],meaning:c[1],example:c[2]||"",deck:c[3]||"Imported",created:today(),nextReview:today(),interval:0,ease:2.5,reps:0});added++}});save();alert(`تم استيراد ${added} كلمة`);show("library")};
document.getElementById("downloadTemplate").onclick=()=>download("vocabulary-template.csv","word,meaning,example,deck\nachieve,يحقق,I want to achieve my goal.,General English\n");
document.getElementById("exportJson").onclick=()=>download("my-vocabulary-backup.json",JSON.stringify(words,null,2));
document.getElementById("importJson").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let data=JSON.parse(await f.text());if(!Array.isArray(data))throw 0;if(confirm("سيتم استبدال الكلمات الحالية بالنسخة الاحتياطية. متابعة؟")){words=data;save();alert("تمت الاستعادة")}}catch{alert("ملف النسخة الاحتياطية غير صالح")}};
function download(name,data){let a=document.createElement("a"),u=URL.createObjectURL(new Blob([data],{type:"text/plain;charset=utf-8"}));a.href=u;a.download=name;a.click();URL.revokeObjectURL(u)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
renderHome();renderLibrary();
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;let b=document.getElementById("installBtn");b.classList.remove("hidden");b.onclick=async()=>{deferredPrompt.prompt();deferredPrompt=null;b.classList.add("hidden")}});
// Automatic Arabic meaning and English example
(() => {
  const wordInput = document.getElementById("word");
  const meaningInput = document.getElementById("meaning");
  const exampleInput = document.getElementById("example");

  let timer;
  let request = 0;

  wordInput.addEventListener("input", () => {
    clearTimeout(timer);
    const word = wordInput.value.trim();
    const token = ++request;

    meaningInput.value = "";
    exampleInput.value = "";

    if (!word) return;

    timer = setTimeout(async () => {
      const valid = () =>
        token === request &&
        wordInput.value.trim() === word;

      const translate = async () => {
        try {
          const url =
            "https://api.mymemory.translated.net/get?q=" +
            encodeURIComponent(word) +
            "&langpair=en%7Car";

          const response = await fetch(url);
          const data = await response.json();

          if (valid() && !meaningInput.value &&
              Number(data.responseStatus) === 200) {
            meaningInput.value =
              data.responseData.translatedText;
          }
        } catch {
          console.log("Translation unavailable");
        }
      };

      const getExample = async () => {
        try {
          const response = await fetch(
            "https://api.dictionaryapi.dev/api/v2/entries/en/" +
            encodeURIComponent(word)
          );

          if (!response.ok) return;

          const data = await response.json();

          for (const entry of data) {
            for (const meaning of entry.meanings) {
              for (const definition of meaning.definitions) {
                if (definition.example) {
                  if (valid() && !exampleInput.value) {
                    exampleInput.value = definition.example;
                  }
                  return;
                }
              }
            }
          }
        } catch {
          console.log("Example unavailable");
        }
      };

      await Promise.allSettled([
        translate(),
        getExample()
      ]);
    }, 700);
  });
})();
