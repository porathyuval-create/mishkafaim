# VC Analyst — Startup Pitch Auto-Memo

Workflow ל-n8n שמקבל פיץ' של סטארטאפ ב-webhook, מריץ 3 קריאות Claude ברצף (חילוץ → ניתוח → memo), ושולח את ה-memo בטלגרם.

> **קהל יעד של המסמך הזה:** מי שמעולם לא נגע ב-n8n. עברו על הצעדים לפי הסדר.

---

## תוכן עניינים

1. [מה תקבלו בסוף](#מה-תקבלו-בסוף)
2. [דרישות מקדימות](#דרישות-מקדימות)
3. [שלב 1 — ייבוא ה-workflow ל-n8n Cloud](#שלב-1--ייבוא-ה-workflow-ל-n8n-cloud)
4. [שלב 2 — הקמת credentials של Anthropic](#שלב-2--הקמת-credentials-של-anthropic)
5. [שלב 3 — יצירת בוט טלגרם וקבלת ה-Chat ID](#שלב-3--יצירת-בוט-טלגרם-וקבלת-ה-chat-id)
6. [שלב 4 — הקמת credentials של טלגרם ב-n8n](#שלב-4--הקמת-credentials-של-טלגרם-ב-n8n)
7. [שלב 5 — הפעלת ה-workflow וקבלת ה-Webhook URL](#שלב-5--הפעלת-ה-workflow-וקבלת-ה-webhook-url)
8. [שלב 6 — בדיקה (curl + n8n built-in test)](#שלב-6--בדיקה-curl--n8n-built-in-test)
9. [Troubleshooting](#troubleshooting)

---

## מה תקבלו בסוף

- Endpoint ציבורי שמקבל JSON עם פרטי סטארטאפ.
- 3 סבבי ניתוח אוטומטיים של Claude Sonnet 4.6:
  1. **Extract** — חילוץ מבני (ציוני בעיה/פתרון, מתחרים, גודל שוק).
  2. **Analysis** — המלצת INVEST/WATCH/PASS, סיכונים, שאלות due-diligence.
  3. **Memo** — investment memo רשמי ב-markdown.
- הודעת טלגרם עם הציון, ההמלצה וה-memo המלא, מעוצבת ב-HTML.

---

## דרישות מקדימות

- חשבון [n8n Cloud](https://n8n.io/) פעיל (גם trial עובד).
- מפתח API של [Anthropic](https://console.anthropic.com/) עם קרדיט (קריאות ב-Sonnet 4.6 — בסביבות 1-3¢ לפיץ').
- חשבון טלגרם.

---

## שלב 1 — ייבוא ה-workflow ל-n8n Cloud

1. היכנסו ל-n8n Cloud. בדשבורד הראשי לחצו על **"Create Workflow"** (כפתור למעלה מימין). פתח workflow ריק חדש.
2. בתפריט שלוש-נקודות (`⋯`) למעלה מימין → **"Import from File"**.
3. בחרו את הקובץ `workflow.json` שבתיקייה הזו.
4. אחרי הייבוא תראו 9 nodes מחוברים:
   - שורה ראשית (אופקית): `Receive Startup Pitch` → `Extract Structured Pitch` → `Investment Analysis` → `Generate Investment Memo` → `Format Telegram Message` → `Send Memo to Investor`
   - מתחת ל-3 ה-Chain nodes: 3 sub-nodes כתומים של Anthropic, מחוברים כלפי מעלה.
5. **אל תפעילו עדיין** את ה-workflow (toggle ה-Active למעלה מימין שיהיה כבוי). אנחנו צריכים קודם להגדיר credentials.

> **אם הייבוא נכשל:** ודאו שהגרסה של n8n היא 1.x ומעלה. אם אתם על Cloud עדכני זה אמור לעבוד. בייבוא ידני (העתק-הדבק JSON) — לחצו `Ctrl/Cmd + A` בתוך ה-canvas הריק, הדביקו את ה-JSON, ו-n8n יזהה אותו אוטומטית.

---

## שלב 2 — הקמת credentials של Anthropic

1. בתפריט השמאלי של n8n → **Credentials** → **"Create Credential"**.
2. חפשו **"Anthropic"** ובחרו אותו.
3. בשדה **API Key** הדביקו את המפתח שלכם מ-[console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys).
4. שם ה-credential: השאירו `Anthropic account` (זה השם שמופיע ב-workflow.json) או שנו אחרי שתחברו ב-UI.
5. **Save**. n8n יבצע בדיקה אוטומטית — אתם אמורים לראות `Connection tested successfully`.
6. חזרו ל-workflow. פתחו את אחד מ-3 ה-sub-nodes הכתומים (`Anthropic — Extract`, `Anthropic — Analysis`, `Anthropic — Memo`). בכל אחד מהם:
   - בשדה **Credential to connect with** — בחרו את ה-Anthropic account שזה עתה יצרתם.
   - בשדה **Model** — ודאו שכתוב `claude-sonnet-4-6`. אם הרשימה הנפתחת לא מציגה אותו, הקלידו ידנית.
   - שמרו (`Save` למעלה מימין).

> **חשוב:** יש 3 sub-nodes נפרדים, כל אחד עם credential משלו. עברו על כולם.

---

## שלב 3 — יצירת בוט טלגרם וקבלת ה-Chat ID

### 3א — יצירת הבוט

1. פתחו את אפליקציית טלגרם.
2. חפשו את [`@BotFather`](https://t.me/BotFather) (הסימון הכחול הרשמי).
3. שלחו `/newbot`.
4. עקבו אחר ההוראות: בחרו שם תצוגה (לדוגמה: `VC Analyst Demo`) ושם משתמש שמסתיים ב-`_bot` (לדוגמה: `vc_analyst_demo_bot`).
5. BotFather יחזיר לכם **HTTP API Token** — מחרוזת בצורת `123456789:ABC-DEF...`. **שמרו את הטוקן הזה.**

### 3ב — קבלת ה-Chat ID שלכם

ה-Chat ID הוא המזהה של היוזר/הקבוצה שתקבל את ההודעות.

1. שלחו הודעה לבוט שיצרתם (כל הודעה — לדוגמה `hello`). זה חייב לקרות לפני שלב 2 כדי שהבוט "ידע" שאתם קיימים.
2. פתחו בדפדפן את הכתובת הבאה (החליפו `<TOKEN>` בטוקן מ-3א):
   ```
   https://api.telegram.org/bot<TOKEN>/getUpdates
   ```
3. תקבלו JSON. חפשו את השדה `"chat":{"id":...}` — המספר שם הוא ה-Chat ID שלכם (לדוגמה: `123456789` או `-1001234567890` לקבוצה).
4. **שמרו את ה-Chat ID.**

> **טיפ:** אם רוצים שההודעות יישלחו לקבוצת VC שלמה — צרו קבוצה בטלגרם, הוסיפו את הבוט כחבר, שלחו הודעה בקבוצה, ובצעו את `/getUpdates`. ה-ID של קבוצה תמיד שלילי (מתחיל ב-`-`).

---

## שלב 4 — הקמת credentials של טלגרם ב-n8n

1. b-n8n: **Credentials** → **"Create Credential"** → חפשו **"Telegram"**.
2. הדביקו את ה-Bot Token מ-3א.
3. **Save**. n8n יבדוק חיבור (מבצע `getMe` מול ה-API).
4. חזרו ל-workflow. פתחו את ה-node `Send Memo to Investor`:
   - בשדה **Credential to connect with** — בחרו את ה-Telegram bot שיצרתם.
   - בשדה **Chat ID** — הדביקו את ה-Chat ID משלב 3ב (החליפו את הטקסט `REPLACE_WITH_YOUR_CHAT_ID`).
   - השאירו את שאר השדות כפי שהם.
   - **Save**.

---

## שלב 5 — הפעלת ה-workflow וקבלת ה-Webhook URL

1. פתחו את ה-node `Receive Startup Pitch` (בקצה השמאלי של ה-workflow).
2. תראו שני URLs:
   - **Test URL** — לבדיקה ידנית בלבד. עובד רק כשאתם לוחצים על "Listen for Test Event".
   - **Production URL** — ה-URL האמיתי שתשלחו אליו פיצ'ים. **זה ה-URL שתשתפו עם המנכ"ל/יזמים.**
3. העתיקו את ה-Production URL — הוא ייראה משהו כמו:
   ```
   https://<your-subdomain>.app.n8n.cloud/webhook/startup-pitch
   ```
4. למעלה מימין של ה-workflow — הפעילו את ה-toggle **"Active"** (יהפוך לירוק).
5. שמרו את ה-workflow (`Cmd/Ctrl + S`).

---

## שלב 6 — בדיקה (curl + n8n built-in test)

### בדיקה 1: n8n built-in webhook test

1. פתחו את ה-node `Receive Startup Pitch`.
2. לחצו **"Listen for Test Event"** (n8n יחכה לבקשה אחת).
3. בלשונית `Body` (בתוך ה-test panel) הדביקו את הפיץ' הראשון מתוך `sample-pitches.json` (האובייקט הראשון במערך).
4. לחצו **"Execute Workflow"** או שלחו את הבקשה מ-curl (ראו למטה) — n8n יצלם את ה-event ויריץ את ה-workflow.
5. תראו את כל ה-nodes נדלקים בירוק ברצף. ב-Telegram אמורה להגיע הודעה תוך ~30 שניות.

### בדיקה 2: curl מהטרמינל

החליפו `<WEBHOOK_URL>` ב-Production URL שלכם:

```bash
curl -X POST <WEBHOOK_URL> \
  -H "Content-Type: application/json" \
  -d '{
    "startup_name": "Acme AI",
    "founder_name": "Jane Doe",
    "founder_email": "jane@acme.ai",
    "stage": "Seed",
    "industry": "AI",
    "problem": "Enterprise sales teams waste 60% of their time on data entry into CRMs instead of selling.",
    "solution": "AI agent that listens to sales calls and updates CRM fields automatically, with zero manual intervention.",
    "target_customer": "Mid-market B2B SaaS sales orgs (50-500 reps)",
    "traction": "$420K ARR, 38 customers, 142% net revenue retention over 6 months",
    "raise_amount": "$4M Seed",
    "website": "https://acme.ai"
  }'
```

ה-response של ה-curl יהיה ה-output של ה-Telegram node (אובייקט message מטלגרם — סימן שההודעה נשלחה).

---

## Troubleshooting

### השגיאה: `Could not find credential of type anthropicApi`

לא חיברתם credentials באחד מ-3 ה-Anthropic sub-nodes. פתחו כל אחד ובדקו שהשדה `Credential to connect with` מאוכלס.

### השגיאה: `Bad Request: chat not found` בטלגרם

- וודאו שכתבתם הודעה ראשונה לבוט מהיוזר שלכם (שלב 3ב.1).
- בדקו שה-Chat ID נכון. ID של יוזר חיובי, ID של קבוצה שלילי (מתחיל ב-`-100`).

### השגיאה: `Bad Request: can't parse entities` בטלגרם

ה-memo מכיל תווי HTML שטלגרם לא מצליח לפרסר. הקוד ב-`Format Telegram Message` כבר מבצע escape, אבל אם זה קורה — פתחו את ה-node `Generate Investment Memo` והוסיפו ל-system prompt: `Never use < or > characters in output.`

### ה-memo נחתך באמצע

טלגרם מגביל הודעה ל-4096 תווים. הקוד שלנו חותך ב-4000. אם תרצו ארוך יותר — או שתפצלו לכמה הודעות (Code node עם `splitInBatches`) או תשלחו את ה-memo כקובץ (Telegram node, פעולה `Send Document`).

### הציון תמיד "N/A" בכותרת ההודעה

ה-output של `Investment Analysis` לא חזר כ-JSON תקין. פתחו את ה-execution ב-n8n, לחצו על ה-node `Investment Analysis`, ובדקו את ה-output ב-tab "JSON". אם Claude עטף ב-```json``` — הקוד שלנו אמור להתמודד עם זה, אבל אם יש טקסט נוסף לפני/אחרי — חזקו את ה-system prompt עם הוראה "Output JSON only, nothing else, no preamble."

### Anthropic מחזיר `model_not_found`

ייתכן שה-model ID השתנה. בדקו ב-[docs.anthropic.com/en/docs/about-claude/models](https://docs.anthropic.com/en/docs/about-claude/models) מה ה-ID העדכני, ועדכנו בכל 3 ה-sub-nodes.

### ה-workflow פעיל אבל ה-webhook מחזיר 404

- ודאו שאתם פונים ל-**Production URL** ולא ל-Test URL.
- ה-Test URL עובד רק כשלחצתם "Listen for Test Event" באותו רגע.

---

## מבנה הקבצים בתיקייה

```
n8n-vc-analyst/
├── workflow.json         # ה-workflow להעלאה ל-n8n
├── README.md             # הקובץ הזה
├── sample-pitches.json   # 3 פיצ'ים לדוגמה לבדיקות
└── prompts.md            # תיעוד 3 ה-prompts והרציונל שלהם
```
