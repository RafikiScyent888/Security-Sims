# Planned: two new Security+ sims (not built)

Stored 16 December 2026 at the owner's request. The owner: "These are two new sims for the security exam of V7 that some students
are seeing and they might carry over to V8." Then: "Store these in the security sims."

**Status: planned, talked through, not built.** Nothing is on the dashboard and nothing is live. They are the **first things built**
when the owner says build.

**The order when the owner says build:**

1. **Search first.** Gather the public information on these two kinds of sim and what is being said about them online. Use CompTIA's
   own pages, NIST, the FBI and FTC on gift card scams, and teaching sites. Avoid exam dump sites, and copy no real exam item.
2. **Show the objectives.** Read the Security+ V7 (SY0-701) section of the owner's "All updated Objectives" doc fresh and show the
   objectives each sim is built on.
3. **Then build.**

**Where they go:** two new labs on the Security Sims dashboard (Security+ SY0-701). No 3D models for these two (the owner).

## 1. Identify the phishing emails

The student is **the target**: it's their own inbox. The theme is gift card scams sent as if from the CEO and the executive staff.

- **The inbox:** at least **six different phishing emails**, mixed with **real emails** from the same executives, so the student has to
  hunt for the scams instead of flagging everything. Email only for now: no text messages or phone calls (the owner).
- **Three steps for each email:**
  1. Mark it real or phishing.
  2. Click the warning signs (display name vs. real address, a lookalike domain, a reply-to that differs, urgency, secrecy, "I'm in
     a meeting", the gift card ask).
  3. Choose what to do next: six options, one right and five near misses.
- **Technical details included:** the full headers, with SPF, DKIM and DMARC results. The owner: "they are supposed to be checking
  that to ensure that the emails are legit."

## 2. Password policy enforcement

- **Six lists of 24 passwords each.**
- **Graded against CompTIA's objectives**, the exam they are studying for, not NIST's newer guidance. The owner: "Password standards
  are to be done to the CompTIA objectives because that is the exam they are studying for."
- **Graded with check boxes:** for each password the student ticks each rule it meets, so a password can meet every rule but one. The
  student marks it weak or strong, and every reason a weak one fails, from the full set: too short, missing a character type, a
  dictionary word with swapped-in symbols, a keyboard pattern, personal information, reused or a known common password. Every type
  of password appears.
- **Personal details in the brief:** the user's pet, birthday, family names and company, so a password built from them is weak, and
  only a student who read the brief knows it. The owner: "there are still people out there that do not take strong passwords
  seriously."

## Both sims follow the program's rules

- AAA contrast on painted pixels, the royal palette, the program footer, Easier reading.
- Unlimited tries, with hints from the third wrong attempt that never give the answer.
- A wrong pick goes red and stays red until solved or reset, marked by colour, an inset rule and words.
- Every wrong option is a near miss.

## Still to settle with the owner before building

- **Phishing:** how many real emails sit beside the six phishing ones (recommended: six, so twelve in the inbox).
- **The standing "five additional scenarios":** whether they come on top of the six phishing emails and the six password lists, or
  are counted inside them.
- **Password check boxes:** how a wrong tick shows and hints (recommended: it turns red and stays red, and the hints climb the usual
  three rungs for that password).
