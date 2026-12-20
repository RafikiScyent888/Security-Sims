/* Password Policy Enforcement: the nine rules (December 2026), from CompTIA's password best practices for Security+ (SY0-701): length,
   complexity (the four character types), reuse, and the things a strong password never is: a dictionary word or common password (even
   with symbols swapped in), a keyboard pattern or sequence, or anything personal. One file for the page, the list builder
   (tools/make-password-lists.mjs) and the checks (verify/pwdata.mjs), so the answer key and the page can never disagree.
   Expiration and minimum age are on each list's policy too; they govern when a password changes, not which one, so they're explained
   there rather than ticked. */
(function (G) {
  "use strict";
  var LEET = { "@": "a", "4": "a", "3": "e", "!": "i", "0": "o", "$": "s", "5": "s", "7": "t", "+": "t" };
  /* dictionary words and common passwords: a password whose letters, once the numbers and symbols at its ends are taken away and its
     symbols swapped back, are exactly one of these */
  var WORDS = ("password welcome sunshine princess football baseball basketball dragon monkey letmein iloveyou shadow master freedom " +
    "whatever summer winter spring autumn january february march april june july august september october november december " +
    "championship transportation thunderstorm wonderland strawberry friendship motorcycle lighthouse playground everything watermelon " +
    "butterfly pineapple adventure chocolate dragonfly hurricane blueberry snowflake sunflower christmas beautiful university " +
    "summertime wintertime halloween computer security admin administrator login qwerty asdfgh starlight").split(" ");
  /* whole passwords on every attacker's list of the most common */
  var COMMON = "123456 12345678 123456789 1234567890 password1 password123 qwerty123 abc123 111111 1q2w3e4r iloveyou1 admin123 welcome1".split(" ");
  var SEQS = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890", "abcdefghijklmnopqrstuvwxyz", "1qaz2wsx3edc4rfv", "qazwsxedcrfv"];

  function deleet(s, one) { return s.toLowerCase().split("").map(function (c) { return c === "1" ? one : (LEET[c] || c); }).join(""); }
  function core(p) { return p.replace(/^[^A-Za-z]+/, "").replace(/[^A-Za-z]+$/, ""); }
  function rev(s) { return s.split("").reverse().join(""); }

  function dictWord(p) {
    var lower = p.toLowerCase();
    if (COMMON.indexOf(lower) >= 0) return { word: p, common: true };
    var c = core(p); if (c.length < 3) return null;
    var tries = [c.toLowerCase(), deleet(c, "i"), deleet(c, "l")];
    for (var i = 0; i < tries.length; i++) if (WORDS.indexOf(tries[i]) >= 0) return { word: tries[i], common: false, swapped: tries[i] !== c.toLowerCase() };
    return null;
  }
  function patternRun(p) {
    var s = p.toLowerCase();
    for (var i = 0; i + 4 <= s.length; i++) {
      var sub = s.substr(i, 4);
      if (/^(.)\1\1\1$/.test(sub)) { var j = i + 4; while (j < s.length && s[j] === s[i]) j++; return { run: p.substr(i, j - i), kind: "the same character over and over" }; }
      for (var k = 0; k < SEQS.length; k++) {
        var seqs = [SEQS[k], rev(SEQS[k])];
        for (var m = 0; m < 2; m++) if (seqs[m].indexOf(sub) >= 0) {
          var end = i + 4; while (end < s.length && seqs[m].indexOf(s.substring(i, end + 1)) >= 0) end++;
          var kind = k === 3 ? "numbers in order" : k === 4 ? "letters in alphabet order" : "keys side by side on the keyboard";
          return { run: p.substring(i, end), kind: kind };
        }
      }
    }
    return null;
  }
  function personal(p, list) {
    var raw = p.toLowerCase(), a = deleet(p, "i"), b = deleet(p, "l");
    for (var i = 0; i < list.tokens.length; i++) {
      var t = list.tokens[i][0];
      if (/^\d+$/.test(t) ? raw.indexOf(t) >= 0 : (raw.indexOf(t) >= 0 || a.indexOf(t) >= 0 || b.indexOf(t) >= 0)) return { token: t, why: list.tokens[i][1] };
    }
    return null;
  }
  function stripDigits(s) { return s.replace(/[0-9]/g, ""); }
  function reused(p, list) {
    for (var i = 0; i < list.history.length; i++) { var h = list.history[i]; if (p === h || stripDigits(p) === stripDigits(h)) return { old: h, exact: p === h }; }
    return null;
  }

  var RULES = [
    { id: "length", label: function (L) { return "At least " + L.minLength + " characters"; } },
    { id: "upper", label: function () { return "Has an uppercase letter (A to Z)"; } },
    { id: "lower", label: function () { return "Has a lowercase letter (a to z)"; } },
    { id: "number", label: function () { return "Has a number (0 to 9)"; } },
    { id: "special", label: function () { return "Has a special character (! # $ & @ and so on)"; } },
    { id: "dict", label: function () { return "Not a dictionary word or common password, even with symbols swapped in (P@ssw0rd)"; } },
    { id: "pattern", label: function () { return "No keyboard pattern or sequence (qwerty, asdf, 1234, abcd, aaaa)"; } },
    { id: "personal", label: function () { return "No personal information (names, pets, dates, places, the company)"; } },
    { id: "reuse", label: function () { return "Not a previous password, even with only its numbers changed"; } }
  ];

  /* does password p meet each rule of list L? */
  function evaluate(p, L) {
    return {
      length: p.length >= L.minLength,
      upper: /[A-Z]/.test(p), lower: /[a-z]/.test(p), number: /[0-9]/.test(p), special: /[^A-Za-z0-9]/.test(p),
      dict: !dictWord(p), pattern: !patternRun(p), personal: !personal(p, L), reuse: !reused(p, L)
    };
  }
  function strong(p, L) { var e = evaluate(p, L); return RULES.every(function (r) { return e[r.id]; }); }

  /* why a box is wrong: the student ticked a rule it fails, or left a rule it meets unticked. It says what's true for that rule only. */
  function explain(rule, p, L) {
    var met = evaluate(p, L)[rule], who = L.first, ch;
    switch (rule) {
      case "length": return met ? "It does meet this: it's " + p.length + " characters, and " + who + "'s policy needs at least " + L.minLength + "."
                                : "Not met: it's only " + p.length + " characters, and " + who + "'s policy needs at least " + L.minLength + ".";
      case "upper": ch = (p.match(/[A-Z]/) || [])[0]; return met ? "It does meet this: \u201C" + ch + "\u201D is an uppercase letter." : "Not met: there's no uppercase letter (A to Z) anywhere in it.";
      case "lower": ch = (p.match(/[a-z]/) || [])[0]; return met ? "It does meet this: \u201C" + ch + "\u201D is a lowercase letter." : "Not met: there's no lowercase letter (a to z) anywhere in it.";
      case "number": ch = (p.match(/[0-9]/) || [])[0]; return met ? "It does meet this: \u201C" + ch + "\u201D is a number." : "Not met: there's no number (0 to 9) anywhere in it.";
      case "special": ch = (p.match(/[^A-Za-z0-9]/) || [])[0]; return met ? "It does meet this: \u201C" + ch + "\u201D is a special character." : "Not met: there's no special character in it; it's all letters and numbers.";
      case "dict":
        if (met) return "It does meet this: it isn't a dictionary word or a common password on its own, even with its symbols swapped back." +
          (/[A-Za-z]{3,}[-. _][A-Za-z]{3,}[-. _][A-Za-z]{3,}/.test(p) ? " Several unrelated words joined together is a passphrase, which the policy allows." : "");
        var d = dictWord(p);
        if (d.common) return "Not met: \u201C" + p + "\u201D is on every list of common passwords that attackers try first.";
        return "Not met: take away the numbers and symbols at the ends" + (d.swapped ? " and swap the symbols back (@ is a, 3 is e, $ is s, 0 is o, 1 is i, 7 is t)" : "") +
          " and it's \u201C" + d.word + "\u201D, a dictionary word or common password. Cracking tools try those words, with those swaps, first.";
      case "pattern":
        if (met) return "It does meet this: there's no keyboard pattern, run of letters or numbers in order, or repeated character in it.";
        var r = patternRun(p); return "Not met: \u201C" + r.run + "\u201D is " + r.kind + ", one of the first things a cracking tool tries.";
      case "personal":
        if (met) return "It does meet this: nothing in it comes from " + who + "'s details in the brief.";
        var q = personal(p, L); return "Not met: \u201C" + q.token + "\u201D comes from the brief: " + q.why + ". Anyone who knows " + who + ", or can find them online, can guess it.";
      case "reuse":
        if (met) return "It does meet this: it isn't one of " + who + "'s last five passwords, even allowing for changed numbers.";
        var u = reused(p, L); return "Not met: it's " + who + "'s previous password \u201C" + u.old + "\u201D" + (u.exact ? "" : " with only the numbers changed") + ". The policy blocks the last five.";
    }
    return "";
  }

  G.PWRULES = { RULES: RULES, evaluate: evaluate, strong: strong, explain: explain, dictWord: dictWord, patternRun: patternRun, personal: personal, reused: reused };
})(typeof window !== "undefined" ? window : globalThis);
