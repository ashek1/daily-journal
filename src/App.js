import { useState } from "react";

const defaultEntry = {
  date: new Date().toISOString().split("T")[0],
  chantingRounds: "",
  chantingStart: "",
  chantingEnd: "",
  readingStart: "",
  readingEnd: "",
  booksReading: "",
  wakeUp: "",
  sleep: "",
  officeStart: "",
  officeEnd: "",
  kidsTime: "",
  spouseTime: "",
  familyTime: "",
  upskillTime: "",
  otherTime: "",
  summary: "",
};

const Section = ({ title, icon, color, children }) => (
  <div className={`rounded-2xl border-2 ${color} p-4 mb-4`}>
    <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2 text-sm uppercase tracking-wide">
      <span>{icon}</span>{title}
    </h3>
    <div className="grid grid-cols-2 gap-3">{children}</div>
  </div>
);

const Field = ({ label, type = "text", value, onChange, full = false, placeholder = "" }) => (
  <div className={full ? "col-span-2" : ""}>
    <label className="block text-xs text-gray-500 mb-1 font-medium">{label}</label>
    {type === "textarea" ? (
      <textarea
        rows={3}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none bg-white"
      />
    ) : (
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
      />
    )}
  </div>
);

const calcDuration = (start, end) => {
  if (!start || !end) return null;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const diff = (eh * 60 + em) - (sh * 60 + sm);
  if (diff <= 0) return null;
  const h = Math.floor(diff / 60), m = diff % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const Duration = ({ start, end }) => {
  const d = calcDuration(start, end);
  return d ? <span className="text-xs text-indigo-500 font-semibold ml-1">({d})</span> : null;
};

function buildOutlookEmail(entry) {
  const dur = (s, e) => calcDuration(s, e) || "—";
  const fmt = v => v || "—";

  const body = `📔 DAILY JOURNAL — ${entry.date}

🙏 SPIRITUAL PRACTICE
• Chanting Rounds: ${fmt(entry.chantingRounds)}
• Chanting Time: ${fmt(entry.chantingStart)} – ${fmt(entry.chantingEnd)}  ${dur(entry.chantingStart, entry.chantingEnd) !== "—" ? `(${dur(entry.chantingStart, entry.chantingEnd)})` : ""}
• Reading: ${fmt(entry.readingStart)} – ${fmt(entry.readingEnd)}  ${dur(entry.readingStart, entry.readingEnd) !== "—" ? `(${dur(entry.readingStart, entry.readingEnd)})` : ""}
• Books Reading: ${fmt(entry.booksReading)}

⏰ DAILY SCHEDULE
• Wake Up: ${fmt(entry.wakeUp)}
• Sleep: ${fmt(entry.sleep)}
• Office Work: ${fmt(entry.officeStart)} – ${fmt(entry.officeEnd)}  ${dur(entry.officeStart, entry.officeEnd) !== "—" ? `(${dur(entry.officeStart, entry.officeEnd)})` : ""}

👨‍👩‍👧 FAMILY TIME
• Kids Time: ${fmt(entry.kidsTime)} hrs
• Spouse Time: ${fmt(entry.spouseTime)} hrs
• Family Time: ${fmt(entry.familyTime)} hrs

📈 PERSONAL GROWTH
• Upskill Time: ${fmt(entry.upskillTime)} hrs
• Other Time: ${fmt(entry.otherTime)} hrs

✍️ SUMMARY
${fmt(entry.summary)}

---
Sent from My Daily Journal App`;

  const subject = `Daily Journal – ${entry.date}`;
  const mailto = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return { mailto, subject, body };
}

function buildICS(entry) {
  const dateStr = entry.date.replace(/-/g, "");
  const toTime = (t) => t ? `${dateStr}T${t.replace(":", "")}00` : null;

  const events = [];
  const addEvent = (summary, start, end, desc = "") => {
    const s = toTime(start), e = toTime(end);
    if (!s || !e) return;
    events.push([
      "BEGIN:VEVENT",
      `DTSTART:${s}`,
      `DTEND:${e}`,
      `SUMMARY:${summary}`,
      desc ? `DESCRIPTION:${desc}` : "",
      "END:VEVENT"
    ].filter(Boolean).join("\n"));
  };

  addEvent("🙏 Chanting", entry.chantingStart, entry.chantingEnd, `Rounds: ${entry.chantingRounds}`);
  addEvent("📖 Reading", entry.readingStart, entry.readingEnd, entry.booksReading);
  addEvent("💼 Office Work", entry.officeStart, entry.officeEnd);

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Daily Journal//EN",
    ...events,
    "END:VCALENDAR"
  ].join("\n");

  return ics;
}

export default function App() {
  const [entry, setEntry] = useState(defaultEntry);
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState("journal");

  const set = (field) => (val) => setEntry(p => ({ ...p, [field]: val }));

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleEmail = () => {
    const { mailto } = buildOutlookEmail(entry);
    window.open(mailto, "_blank");
  };

  const handleICS = () => {
    const ics = buildICS(entry);
    const blob = new Blob([ics], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `journal-${entry.date}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    const { body } = buildOutlookEmail(entry);
    navigator.clipboard.writeText(body).then(() => alert("Journal copied to clipboard! Paste into Outlook."));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-4 font-sans">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="bg-white rounded-2xl shadow p-5 mb-5 text-center">
          <h1 className="text-2xl font-bold text-indigo-700 mb-1">📔 My Daily Journal</h1>
          <p className="text-gray-400 text-xs mb-3">Track your day · Export to Outlook</p>
          <input
            type="date"
            value={entry.date}
            onChange={e => set("date")(e.target.value)}
            className="border border-indigo-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 text-center"
          />
        </div>

        {/* Tabs */}
        <div className="flex bg-white rounded-2xl shadow mb-5 overflow-hidden">
          {[["journal","📔 Journal"],["export","📤 Export to Outlook"]].map(([k,l]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`flex-1 py-3 text-sm font-semibold transition ${tab === k ? "bg-indigo-600 text-white" : "text-gray-500 hover:bg-gray-50"}`}
            >{l}</button>
          ))}
        </div>

        {tab === "journal" && (
          <>
            {/* Spiritual */}
            <Section title="Spiritual Practice" icon="🙏" color="border-purple-200 bg-purple-50">
              <Field label="Chanting Rounds" type="number" value={entry.chantingRounds} onChange={set("chantingRounds")} placeholder="e.g. 16" />
              <div className="col-span-2 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-medium">Chanting Start <Duration start={entry.chantingStart} end={entry.chantingEnd} /></label>
                  <input type="time" value={entry.chantingStart} onChange={e => set("chantingStart")(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-medium">Chanting End</label>
                  <input type="time" value={entry.chantingEnd} onChange={e => set("chantingEnd")(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-medium">Reading Start <Duration start={entry.readingStart} end={entry.readingEnd} /></label>
                  <input type="time" value={entry.readingStart} onChange={e => set("readingStart")(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1 font-medium">Reading End</label>
                  <input type="time" value={entry.readingEnd} onChange={e => set("readingEnd")(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
                </div>
              </div>
              <Field label="Books Reading" value={entry.booksReading} onChange={set("booksReading")} full placeholder="e.g. Atomic Habits, ch. 5" />
            </Section>

            {/* Schedule */}
            <Section title="Daily Schedule" icon="⏰" color="border-blue-200 bg-blue-50">
              <div>
                <label className="block text-xs text-gray-500 mb-1 font-medium">Wake Up Time</label>
                <input type="time" value={entry.wakeUp} onChange={e => set("wakeUp")(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1 font-medium">Sleep Time</label>
                <input type="time" value={entry.sleep} onChange={e => set("sleep")(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1 font-medium">Office Start <Duration start={entry.officeStart} end={entry.officeEnd} /></label>
                <input type="time" value={entry.officeStart} onChange={e => set("officeStart")(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1 font-medium">Office End</label>
                <input type="time" value={entry.officeEnd} onChange={e => set("officeEnd")(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white" />
              </div>
            </Section>

            {/* Family */}
            <Section title="Family Time" icon="👨‍👩‍👧" color="border-green-200 bg-green-50">
              <Field label="Kids Time (hrs)" type="number" value={entry.kidsTime} onChange={set("kidsTime")} placeholder="e.g. 1.5" />
              <Field label="Spouse Time (hrs)" type="number" value={entry.spouseTime} onChange={set("spouseTime")} placeholder="e.g. 1" />
              <Field label="Family Time (hrs)" type="number" value={entry.familyTime} onChange={set("familyTime")} placeholder="e.g. 2" full />
            </Section>

            {/* Growth */}
            <Section title="Personal Growth" icon="📈" color="border-orange-200 bg-orange-50">
              <Field label="Upskill Time (hrs)" type="number" value={entry.upskillTime} onChange={set("upskillTime")} placeholder="e.g. 1" />
              <Field label="Other Time (hrs)" type="number" value={entry.otherTime} onChange={set("otherTime")} placeholder="e.g. 0.5" />
            </Section>

            {/* Summary */}
            <Section title="Daily Summary" icon="✍️" color="border-yellow-200 bg-yellow-50">
              <Field label="Summary / Reflections" type="textarea" value={entry.summary} onChange={set("summary")} full placeholder="How was your day? What went well? What to improve?" />
            </Section>

            <button
              onClick={handleSave}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-2xl transition mb-6 shadow"
            >
              {saved ? "✅ Saved!" : "💾 Save Journal Entry"}
            </button>
          </>
        )}

        {tab === "export" && (
          <div className="bg-white rounded-2xl shadow p-6 mb-6">
            <h2 className="font-bold text-gray-700 text-lg mb-1">Export to Outlook</h2>
            <p className="text-gray-400 text-xs mb-6">Choose how you'd like to send your journal to Outlook.</p>

            <div className="space-y-4">

              <div className="border-2 border-indigo-100 rounded-2xl p-4 hover:border-indigo-300 transition">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">📧</span>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-700 text-sm">Send as Email</div>
                    <div className="text-xs text-gray-400 mb-3">Opens your default mail client (Outlook) with today's journal pre-filled as an email.</div>
                    <button onClick={handleEmail} className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition">
                      Open in Outlook Mail
                    </button>
                  </div>
                </div>
              </div>

              <div className="border-2 border-green-100 rounded-2xl p-4 hover:border-green-300 transition">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">📅</span>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-700 text-sm">Add to Outlook Calendar (.ics)</div>
                    <div className="text-xs text-gray-400 mb-3">Downloads a .ics file with your chanting, reading & office blocks. Double-click to import into Outlook Calendar.</div>
                    <button onClick={handleICS} className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition">
                      Download .ics File
                    </button>
                  </div>
                </div>
              </div>

              <div className="border-2 border-yellow-100 rounded-2xl p-4 hover:border-yellow-300 transition">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">📋</span>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-700 text-sm">Copy to Clipboard</div>
                    <div className="text-xs text-gray-400 mb-3">Copy your formatted journal and paste it anywhere — Outlook email, OneNote, Teams, or a note.</div>
                    <button onClick={handleCopy} className="bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-bold px-4 py-2 rounded-lg transition">
                      Copy Journal Text
                    </button>
                  </div>
                </div>
              </div>

            </div>

            <div className="mt-6 bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-xs text-indigo-700">
              <strong>💡 Pro tip for deeper Outlook integration:</strong> For full two-way sync and automatic calendar entries, you can connect this app to the Microsoft Graph API using your Outlook/Microsoft 365 account. Ask me to set that up!
            </div>
          </div>
        )}

      </div>
    </div>
  );
}