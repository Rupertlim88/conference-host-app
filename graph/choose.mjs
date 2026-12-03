// The header chooses what the graph shows: an abstract of the test set, or an abstract pasted in.

// Every function here also runs in the browser, inlined in the page, so each uses only its arguments, the browser's
// own names and the page's other inlined functions: askHost and untilJudged, and the functions here.

/** The abstract the page's address names, as ?abstract=<id>, when it is a plain talk id. */
export function abstractInAddress(search) {
  const id = new URLSearchParams(search).get("abstract");
  return id && /^[A-Za-z0-9._-]{1,64}$/.test(id) ? id : undefined;
}

/** A pasted text as the conference API's contract takes it: every control character but tab and line breaks, such
 *  as a page break copied from a PDF, made a space, and the ends trimmed. */
export function cleanText(text) {
  return text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F﻿]/g, " ").trim();
}

/** Wires the header's control to the picture: the test set's abstracts, each drawn when chosen, or the paste form,
 *  whose abstract is sent to the matching API. Only the latest choice is drawn; an earlier one still being asked
 *  about stops. */
export function start(picture, fetcher = fetch) {
  const fromTestSet = document.getElementById("mode-test-set");
  const paste = document.getElementById("mode-paste");
  const asker = document.getElementById("asker");
  let latest = 0;
  let ticking = null;
  let draft = { title: "", text: "" };

  function stopClock() {
    clearInterval(ticking);
    ticking = null;
  }

  function waitFor(title) {
    stopClock();
    const sent = Date.now();
    picture.wait(title);
    ticking = setInterval(() => picture.waited(Math.floor((Date.now() - sent) / 1000)), 1000);
  }

  function pasting(on) {
    fromTestSet.setAttribute("aria-pressed", String(!on));
    paste.setAttribute("aria-pressed", String(on));
    asker.hidden = on;
  }

  function offer(askers, chosen) {
    asker.replaceChildren(
      ...askers.map((a) => {
        const option = document.createElement("option");
        option.value = a.id;
        option.textContent = a.title;
        option.selected = a.id === chosen;
        return option;
      }),
    );
    history.replaceState(null, "", `?abstract=${encodeURIComponent(chosen)}`);
  }

  async function showAbstract(id) {
    const mine = ++latest;
    stopClock();
    pasting(false);
    const answer = await untilJudged(() => askHost("graph.view", id ? { abstract: id } : {}, { fetcher }), {
      stillWanted: () => mine === latest,
      onJudging: (judging) => {
        if (ticking) return;
        offer(judging.askers, judging.abstract.id);
        waitFor(judging.abstract.title);
      },
    });
    if (answer === null) return;
    stopClock();
    const again = { label: "Try again", run: () => showAbstract(id) };
    if (answer.status === "ready") {
      offer(answer.askers, answer.graph.abstract.id);
      picture.show(answer.graph);
    } else if (answer.status === "unavailable") {
      offer(answer.askers, answer.abstract.id);
      picture.note(answer.abstract.title, "The matching API could not answer", "Nothing was drawn. Try again in a moment.", again);
    } else if (answer.status === "empty") {
      picture.note("No abstract yet", "No abstract yet", "The demo holds no abstract to match yet.");
    } else {
      picture.note("Matches graph", "The graph could not be drawn", answer.why, again);
    }
  }

  function field(form, label, control) {
    const wrap = document.createElement("label");
    wrap.className = "field";
    const name = document.createElement("span");
    name.textContent = label;
    wrap.append(name, control);
    form.append(wrap);
  }

  function showForm() {
    ++latest;
    stopClock();
    pasting(true);
    const form = document.createElement("form");
    form.className = "paste";
    const heading = document.createElement("h2");
    heading.textContent = "Paste an abstract";
    const hint = document.createElement("p");
    hint.className = "muted";
    hint.textContent = "The matching API matches it against the talks the demo holds. The text is sent only to the matching API, and never kept.";
    form.append(heading, hint);
    const title = document.createElement("input");
    title.name = "title";
    title.maxLength = 500;
    title.value = draft.title;
    field(form, "Title (optional)", title);
    const text = document.createElement("textarea");
    text.name = "text";
    text.required = true;
    text.maxLength = 10_000;
    text.rows = 10;
    text.value = draft.text;
    field(form, "Abstract", text);
    const send = document.createElement("button");
    send.type = "submit";
    send.className = "send";
    send.textContent = "Find matches";
    form.append(send);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      draft = { title: cleanText(title.value), text: cleanText(text.value) };
      if (draft.text === "") return text.focus();
      sendPasted();
    });
    picture.hold("Your abstract", form);
    text.focus();
  }

  async function sendPasted() {
    const mine = ++latest;
    const pasted = draft.title ? { title: draft.title, text: draft.text } : { text: draft.text };
    const name = draft.title || "Your abstract";
    waitFor(name);
    const answer = await untilJudged(() => askHost("graph.fromText", pasted, { mutation: true, fetcher }), {
      stillWanted: () => mine === latest,
    });
    if (answer === null) return;
    stopClock();
    const again = { label: "Try again", run: sendPasted };
    if (answer.status === "ready") picture.show(answer.graph);
    else if (answer.status === "lacking") {
      picture.note(name, "The matching API needs more to go on", answer.whatIsMissing, { label: "Edit the abstract", run: showForm });
    } else if (answer.status === "unavailable") {
      picture.note(name, "The matching API could not answer", "Nothing was matched. Try again in a moment.", again);
    } else picture.note(name, "The graph could not be drawn", answer.why, again);
  }

  fromTestSet.addEventListener("click", () => showAbstract(asker.value || abstractInAddress(location.search)));
  paste.addEventListener("click", showForm);
  asker.addEventListener("change", () => showAbstract(asker.value));
  showAbstract(abstractInAddress(location.search));
}
