// שם לתצוגת שלום (אפשר להחליף/לקבל מהשרת)
const USER_NAME = "אחותי הבכורה";

/* ---------- זמן ותאריך ---------- */
function updateDateTime(){
  const elDate = document.getElementById('datetime');
  const now = new Date();

  const dateStr = now.toLocaleDateString('he-IL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  const timeStr = now.toLocaleTimeString('he-IL', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false
  });

  elDate.textContent = `${timeStr} | ${dateStr}`;
}

function setGreeting(){
  const elHi = document.getElementById('greeting');
  elHi.textContent = `שלום ${USER_NAME}`;
}

setGreeting();
updateDateTime();
setInterval(updateDateTime, 1000);

/* ---------- פתיחה/סגירה של הסרגל במובייל ---------- */
const btn = document.getElementById('toggleSidebar');
const sidebar = document.querySelector('.sidebar');
btn?.addEventListener('click', () => {
  sidebar.classList.toggle('open');
});

/* כלי עזר: להוציא שם "נקי" מהלינק (גם אם יש Badge/תוכן נוסף) */
function getLinkName(link){
  // עדיפות לשם מפורש אם תגדירי: <a data-label="...">
  const explicit = link.dataset?.label;
  if (explicit) return explicit.trim();

  // טקסט הצומת הראשון (בד"כ הכיתוב הראשי של הכפתור)
  const firstNodeText = link.childNodes[0]?.nodeValue;
  if (firstNodeText && firstNodeText.trim()) return firstNodeText.trim();

  // נפילה חזרה לטקסט מלא
  return link.textContent.trim().replace(/\s+/g, ' ');
}

/* ---------- עדכון תוכן לפי לחיצה על פריט בתפריט ---------- */
function wireNavToContent() {
  const links = document.querySelectorAll('.sidebar .nav__item:not(.disabled)');
  const titleEl = document.getElementById('contentTitle');
  const textEl  = document.getElementById('contentText');

  links.forEach(link => {
    link.addEventListener('click', (ev) => {
      ev.preventDefault(); // לא לנווט לשום מקום

      const name = getLinkName(link);

      // הדגשת פריט פעיל
      document.querySelectorAll('.nav__item.active')
        .forEach(el => el.classList.remove('active'));
      link.classList.add('active');

      // לעדכן hash ב-URL (אפשר להחליף ל-history.replaceState אם לא רוצים היסטוריה)
      window.location.hash = encodeURIComponent(name);

      // עדכון התוכן
      const msg = `נלחץ כפתור ${name}`;
      titleEl.textContent = msg;
      textEl.textContent  = msg;

      // כותרת העמוד
      document.title = `לוח ניהול - ${name}`;

      // חוויית מובייל: לסגור את הסרגל אחרי בחירה
      if (sidebar?.classList.contains('open')) {
        sidebar.classList.remove('open');
      }
    });
  });
}

/* ---------- התחלה לפי ה-Hash (אם יש), אחרת לבחור את הראשון ---------- */
function setDefaultActive(){
  const first = document.querySelector('.sidebar .nav__item:not(.disabled)');
  if (first) first.click();
}

function initFromHash(){
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw) { setDefaultActive(); return; }

  const wanted = decodeURIComponent(raw);
  const candidates = Array.from(document.querySelectorAll('.sidebar .nav__item'));

  // למצוא לינק שתואם לשם (גם אם יש Badge/תוכן נוסף)
  const match = candidates.find(a => getLinkName(a) === wanted);

  if (match && !match.classList.contains('disabled')) {
    match.click();
  } else {
    setDefaultActive();
  }
}

/* ---------- טולטיפ וללא פעולה עבור כפתור מושבת ---------- */
document.querySelector('.sidebar')?.addEventListener('click', (e) => {
  const disabled = e.target.closest('.nav__item.disabled');
  if (!disabled) return;
  e.preventDefault(); // לא לנווט ל-#
  // "הבזק" טולטיפ גם בקליק (בנוסף ל-hover)
  disabled.classList.add('show-tip');
  setTimeout(() => disabled.classList.remove('show-tip'), 1200);
});

wireNavToContent();
initFromHash();
