# WET-PAINT — Saltline Resident Dossier

**Status:** Provisional character-development and playable-content draft. The nine existing Chapter 2 labels now have authored request/reaction data in the working branch; profile histories and naming questions remain subject to story-bible review.  
**Authority:** Story bible Version 3.3 remains authoritative. This dossier develops the existing Saltline survivors without changing the flood, the false roll, the required proof, the five chapter plots or the endings.  
**Implementation boundary:** No gameplay, seed selection, resident-slot ID, rescue coordinate, Witness penalty or save format is changed by this document.

## Purpose

The Saltline residents must be people before they are evidence. At present, the Chapter 2 encounter gives the player three named labels and asks them to pull those people out. The refuge then presents a general vote. The code does not yet give any of the nine possible residents an individual history, personal demand, point of view or distinct response.

This dossier gives each existing name a playable human stake. It does not turn the residents into a formal faction, make them speak with one voice, or make their suffering exist to improve Milo.

The central design rule is:

> A resident's testimony may help prove the truth, but their life must not begin and end with being useful to Milo's investigation.

## 1. Existing structure — preserve

The deterministic resident variation in `src/game/seedVariationResolver.ts` selects one of three named sets:

| Seed set | Left position | Middle position | Right position |
| --- | --- | --- | --- |
| `west_gate` | Amara Bell · pump operator | Tomas Imani · tram porter | Nadiya Costa · shopkeeper |
| `pump_house` | Ren Ito · boiler fitter | Sana Baptiste · laundry worker | Elias Mensah · night clerk |
| `mill_steps` | Mina Park · porter | Dara Okafor · sign painter | Oren Diallo · dock tally clerk |

These sets are alternate casts for different seeded runs. They are not three neighbourhood factions and should not all appear in the same rescue.

Preserve the following implementation contracts:

- The stable encounter identifiers remain `left`, `middle` and `right`. Names are display data, not save identity.
- The three positions and coordinates remain fixed. The player still opens one sluice and performs a separate rescue action for each trapped resident.
- The tide continues on its deterministic two-turn cadence. Each resident lost still costs exactly two Witnesses, once.
- Following residents are safe only when Milo reaches an exit. Partial and complete rescue outcomes remain supported.
- The Latch-only back exit, companion actions, save compatibility and existing main RNG sequence remain unchanged.
- The resident variation remains derived from the existing saved Chapter 2 seed variation. Do not reroll it on reload or revisit.

A character profile must enrich the meaning of rescue and refuge. It must not be used to smuggle changes into the encounter rules.

## 2. The nine resident proposals

The role names below come from the existing seed labels. The personal histories, objects, wants and suggested scene behaviour are new proposals for review.

### West Gate set — work, movement and local trade

The three residents each want the district to function again, but they disagree about what must happen first: water, safe movement or the ordinary exchange that lets a household survive.

#### Amara Bell — pump operator

**Personal history:** Amara maintains the local pressure pump that keeps the upper residential taps running. This is a neighbourhood utility station, not the main floodgate mechanism Yuki operated. Before the flood she could tell which block had a leak by the sound the pipe made at night. Since the roll erased the addresses, the repair requests stopped arriving even though the pipes did not stop failing.

**What matters now:** Restore safe water to the occupied rooms before anyone promises a grand reconstruction. She does not want to be made the public face of the flood or treated as the person who can fix the entire district alone.

**Personal object:** A short brass impeller key, filed down at one end to fit the local pump housing. Its grip is worn smooth from use.

**What she asks of Milo:** Help her reach the pump room and listen to the pressure line before declaring the system repaired. Do not promise that one successful repair will restore every home.

**How she behaves:** Practical, impatient with speeches, careful with tools. She checks a person's hands before trusting their instructions.

**Conflict with the others:** She wants the water restarted immediately; Tomas will not send people through an untested route just because the taps are dry.

**Boundary:** Amara did not open the Saltline floodgates and is not a second version of Yuki.

#### Tomas Imani — tram porter

**Personal history:** Tomas works the last stretch of the Veyra Loop interchange, carrying cases and parcels between the platform and the street. He knows which stairways stay passable in heavy rain and which station staff quietly leave a service door unlatched. When the Saltline address disappeared from the route books, the porters stopped being sent to the blocks, even though people were still waiting there.

**What matters now:** A safe, usable way for residents to move without having to beg a patrol or rely on a smuggler. He wants to decide when a route is safe; he will not be used as a human map.

**Personal object:** A punched transfer from the last service that still listed the Saltline stop. It is soft at the fold and darkened by rain.

**What he asks of Milo:** Show him the exit and let him test the route before asking him to lead anyone along it. Do not treat his knowledge as something Milo has acquired by rescuing him.

**How he behaves:** Observant, economical, dryly funny. Counts steps and checks the sound of a stair before putting weight on it.

**Conflict with the others:** He argues that a working pump is useless to someone who cannot reach it safely.

**Boundary:** He is not a police informant or a secret guide to the whole city's tunnels.

#### Nadiya Costa — shopkeeper

**Personal history:** Nadiya ran a small provisions shop at the West Gate approach. She let neighbours take staples on informal credit and kept the balances in her head as often as in the shop book. When the addresses were erased, suppliers stopped accepting orders for the shop. The debts did not disappear; the ability to trade them honestly did.

**What matters now:** Reopen the shop on terms its customers can live with. She wants people to be able to settle what they owe without having their old debts used as another reason to deny them a home.

**Personal object:** A dented brass change tray with three shallow scratches she made to distinguish the shop's daily cash float from money held for customers.

**What she asks of Milo:** Do not announce that all debts are forgiven or that she will reopen tomorrow. Ask her what she can actually afford to stock and whom she wants to serve first.

**How she behaves:** Quick with numbers, sharp about waste, generous in small practical ways but unwilling to be sentimentalised.

**Conflict with the others:** She thinks Amara's repair-first plan ignores the fact that people need food and soap before a district can feel like a home again.

**Boundary:** The shared surname with Pavel Costa does not establish a family relationship. Do not imply that Nadiya is his sister or relative without a deliberate story decision.

### Pump House set — maintenance, care and the right to withhold

This set is tied together by practical night work, but each resident protects a different kind of care: heat, personal belongings or control over their own account.

#### Ren Ito — boiler fitter

**Personal history:** Ren maintains the shared boiler and hot-water loop serving several Saltline buildings. He knows the old pipes expand unevenly and can recognise the sound of a failing joint through a wall. His work was treated as unnecessary once the buildings vanished from the official service schedule; he continued patching the line because people still needed warm water.

**What matters now:** Keep the boiler safe and prevent a rushed repair from flooding the rooms that remain habitable. He would rather shut a system down than pretend it is sound.

**Personal object:** A heavy spanner with one jaw replaced by a piece of filed steel. It does not look valuable, but it fits the old boiler fittings exactly.

**What he asks of Milo:** Give him time to inspect a repair before promising the residents heat. He wants the tools and the affected rooms protected, not a public thank-you.

**How he behaves:** Quiet, exact, and reluctant to speculate. He corrects technical claims instead of arguing about motives.

**Conflict with the others:** Sana wants the laundry and wash area usable; Ren insists the pipework must be checked before the water is turned on.

**Boundary:** His work is domestic boiler maintenance, not Yuki's old floodgate operation.

#### Sana Baptiste — laundry worker

**Personal history:** Sana runs a wash and mending room that serves several families. She knows garments by their repairs: a cuff reinforced twice, a child's sleeve let down, a coat patched with the wrong-coloured thread because it was the only thread available. She kept working after the addresses disappeared because people still brought her clothes and expected them back.

**What matters now:** Return personal belongings to their owners and keep the wash room private. She does not want wet clothing, family items or other intimate possessions laid out for officials and photographers as if they were public exhibits.

**Personal object:** A wooden mending gauge, darkened where her thumb rests, with three tiny notches cut for recurring sleeve lengths.

**What she asks of Milo:** Ask before inspecting or displaying anyone's possessions. Let the residents identify their own things and decide what may be shown to a court or a camera.

**How she behaves:** Attentive to detail, firm about consent, more expressive through the way she handles an object than through long explanation.

**Conflict with the others:** She resists turning the survivors' belongings into a public evidence table. The proof may need personal objects, but the owners decide how those objects are used.

**Boundary:** She is not a magical psychometrist; clothing does not reveal memories or solve the mystery by itself.

#### Elias Mensah — night clerk

**Personal history:** Elias keeps the night desk at the Pump House stores window, signing tools and fuel out to maintenance workers. He is not a Global Civic Registry clerk and has no connection to Pavel Costa's discovery of the true register. He learned the work by watching which crews came back wet, late or without the item they had signed for.

**What matters now:** Keep control of his own account. He is willing to describe the night shifts he worked, but he does not want his name and every detail of his movements handed to the Civic Police without being told what will happen next.

**Personal object:** A small wooden shift token with the stores window's number burned into it. The token opens no door and proves no conspiracy; it is simply the object he carried during his work.

**What he asks of Milo:** Tell him exactly who will receive his statement and what information will be passed on. Do not call his caution cowardice.

**How he behaves:** Watchful, precise about times, uncomfortable with broad promises. He asks a question twice when the first answer is evasive.

**Conflict with the others:** He wants control over disclosure; others may want every available name spoken publicly before the roll call.

**Boundary:** His job, workplace and evidence are separate from Pavel Costa and the Global Civic Registry.

### Mill Steps set — carrying, public memory and wages

These residents know the practical work of moving things and people through the mill approaches. They disagree about what should be carried, what should be made visible and what the city still owes.

#### Mina Park — porter

**Personal history:** Mina works the Mill Steps loading landing, carrying trunks, market crates and furniture between the lower lane and the terraces. She knows how to move a heavy thing without blocking the stair for someone coming the other way. During the flood, she learned that moving possessions and moving people are not the same job.

**What matters now:** People who need to leave must get priority over furniture, merchandise and official equipment. She wants a clear order of movement and the right to change it when someone is in immediate danger.

**Personal object:** A folded leather shoulder pad, repaired with pale cord where the original strap tore under a wardrobe.

**What she asks of Milo:** Do not make a rescue plan that looks efficient on paper but leaves someone unable to climb. Listen when she changes the order.

**How she behaves:** Direct, decisive under pressure, impatient when people argue about who deserves help first.

**Conflict with the others:** She puts people before property; Oren wants the missing work and wages recorded before everyone disperses.

**Boundary:** Mina Park is not Aunty Mina Alvarez. They are separate characters with no established relationship.

#### Dara Okafor — sign painter

**Personal history:** Dara paints shop lettering, door numbers and hand-made notices for the Mill Steps businesses. They know how often a sign is the only public marker of a place after the paperwork has failed. During redevelopment, Dara was asked to paint temporary directions over old shop names; some of those directions remained after the owners were gone.

**What matters now:** Restore the residents' names and chosen spellings in public spaces, but only with the owners' permission. Dara does not want a memorial painted over a living person's home or an official sign that claims to speak for everyone.

**Personal object:** A flat lettering brush with a split wooden handle, wrapped in thread so it can still make a clean downstroke.

**What Dara asks of Milo:** Let the residents choose the words and the surface. Do not make Dara paint a slogan about truth or a mural that turns their lives into Milo's redemption.

**How they behave:** Inventive, exact about lettering, alert to the difference between a sign that gives directions and one that claims authority.

**Conflict with the others:** Dara wants the names made visible; Elias in the Pump House set is cautious about disclosure, and even within this set Oren wants a record that cannot be dismissed as paint.

**Boundary:** The shared surname with Milo Okafor does not establish kinship. Dara's work is not a hidden explanation for Milo's mural.

#### Oren Diallo — dock tally clerk

**Personal history:** Oren tallies cargo and shift loads at the dock approach. His work is repetitive by design: count what arrives, count what leaves, note what is damaged, and make sure the crew's hours are not rounded away. When the Saltline address stopped appearing on dispatch sheets, the work associated with the terraces stopped being counted too.

**What matters now:** Recover recognition for the work and wages that were lost when the address was erased. He does not want a single compensation figure offered to a spokesperson and called a settlement for everyone.

**Personal object:** A hand tally counter whose metal thumb lever has worn a groove into the casing.

**What he asks of Milo:** Do not settle for a headline number. Ask who did the work, who was paid, who was not, and who has the right to decide what counts as repair.

**How he behaves:** Exact, sceptical of round numbers, attentive to omissions. He remembers totals but insists on asking what the total leaves out.

**Conflict with the others:** He wants the unpaid work recorded and accounted for; Mina believes immediate safe movement comes before any ledger.

**Boundary:** The shared surname with Inspector Sofia Diallo does not establish a family relationship. Oren is a dock tally clerk, not a police officer or court official.

## 3. Naming and continuity review

The nine labels already exist in the saved variation resolver, but several create avoidable points of confusion with established characters:

| Existing resident label | Existing cast overlap | Recommended treatment |
| --- | --- | --- |
| Elias Mensah | Elias Ndlovu; Pavel Costa is also a night clerk | Resolve the repeated given name before promoting the resident to canon. Keep the role explicitly at the Pump House stores desk. |
| Mina Park | Aunty Mina Alvarez | Resolve the repeated given name before promoting the resident to canon. Never let UI copy imply they are the same person. |
| Nadiya Costa | Pavel Costa | No kinship is established. Decide deliberately whether the shared surname is intentional. |
| Dara Okafor | Milo Okafor | No kinship is established. Avoid language that implies a family tie or shared artistic history. |
| Oren Diallo | Inspector Sofia Diallo | No kinship is established. Keep their professions and story functions distinct. |

The existing labels are display strings; changing a display name does not require changing `left`, `middle` or `right` IDs. Still, any rename should be made as an explicit reviewed change, not silently folded into character prose.

Names do not prove ancestry or identity. Do not assign an ethnicity, nationality or ancestry from any name.

## 4. What the refuge scene should do

The refuge is where the rescue becomes a relationship. The present scene has Idris challenge Milo and says the survivors vote on whether to trust him. The available choices are to keep the refuge secret, ask what residents want, make an impossible promise, or offer names to the Civic Police.

Keep those choices, their existing effects and their stable IDs. Give the choices more specific human consequences:

- **Keep the refuge secret:** This protects the location and the people who do not consent to public exposure. It must not imply that every resident wants permanent silence.
- **Ask what residents want:** This should make space for different requests, not deliver one unanimous answer. A resident may ask for water, a safe route, returned belongings, control over a statement, or a proper account of work and wages.
- **Promise flats and compensation:** At least one resident should challenge Milo's authority to promise either. The scene should expose the difference between a desire and an enforceable commitment.
- **Offer names to the Civic Police:** Make the cost concrete. A resident may support a documented legal claim while another refuses to have their name disclosed without knowing who will read it.

Do not force all nine profiles into one scene. The saved resident set controls which three are present. At minimum, the selected residents should be individually named in the refuge aftermath and one distinct want should surface from each person who was saved. A lost resident must not be written as though they reached the refuge.

A resident who does not speak can still have a clear action: refusing a photograph, holding onto an object, checking the exit, or choosing to sit apart. Do not use silence as shorthand for agreement.

## 5. Make rescue outcomes personal without changing the rules

The existing encounter has three stable slots and saves a count, not an authored relationship with each individual. Future implementation can add the following narrative layer while leaving the rescue rules intact:

1. Keep the existing selected resident set and slot IDs.
2. Preserve the identity and final status of each slot when the encounter resolves, so the refuge can distinguish who arrived from who was lost.
3. Let saved residents make their own requests and react to disclosure, secrecy and impossible promises.
4. Let the player remember a rescued resident by name in the journal or Side Ledger, rather than recording only “3/3 residents saved”.
5. Never make one resident's personal item a replacement for the signed gate order, the true register or the wider requirement for living witnesses.

Any persistence change must be versioned, save-safe and separately tested. The present task does not authorise a change to the state schema.

## 6. Playable implementation record

The working branch now has a playable Chapter 2 resident pass. The dossier's profile text remains provisional, but these mechanics are implemented:

- The drain encounter records each selected resident's name, role, stable slot and saved/lost status in the existing persisted story flags when it resolves.
- The safe-plank and rush shortcuts also record deterministic resident outcomes. The rush path records the right/third slot as the one left behind, matching the existing choice wording.
- The refuge summary names the people who arrived and explicitly excludes those who did not. It does not turn lost residents into people who are present for the refuge vote.
- Choosing “Ask what the residents want” opens a separate request scene. Each saved resident has two distinct options: back their request or set it aside. The response and a small resident-specific relationship marker are saved in flags.
- The player may return to the group with requests unanswered. An unanswered request is not treated as agreement. Once every saved resident has an answer, the request option is removed from the refuge hub.
- The Chapter 5 stair scene reflects the saved residents' response: backed, set aside, or unanswered. Residents who were lost are not shown on the steps.
- Older full-rescue saves can recover the three names from the saved Chapter 2 resident-set variation. Older partial-rescue saves do not record which particular people survived, so the new content does not invent identities for them.
- No new dependency, central state field, save version or migration was added. The existing rescue movement, turn count, tide cadence, Witness deductions, exits and companion support remain unchanged.

Implementation files include `src/data/saltlineResidents.ts`, `src/game/seedVariationResolver.ts`, `src/game/drainRescueEngine.ts`, and the Chapter 2 node data. Automated coverage is in `src/game/saltlineResidents.test.ts` and the expanded `src/game/drainRescueEngine.test.ts`. Current CI is still the authority for validation; do not mark this playable pass release-verified until the workflow and manual campaign playthrough have passed.

## 7. Writing and design constraints

- Residents are adults with ordinary lives, not a symbolic chorus.
- They can disagree with Milo, Aoife, Idris and each other without becoming hostile or ungrateful.
- Their needs should not all be compensation, public recognition or revenge. Practical wants are meaningful.
- Do not make every resident's object a clue. Some objects are simply possessions that matter to their owner.
- Do not turn their past work into a secret explanation of the flood or the magic.
- Do not let a resident's surname create an unearned family connection to Pavel, Milo or Diallo.
- Keep Yuki distinct from Amara: Yuki operated the floodgate pumps and opened the gates believing the blocks were empty; Amara maintains a local residential pressure pump.
- Keep Elias Mensah distinct from Elias Ndlovu and from Pavel Costa. Different workplace, role and chain of responsibility.
- Keep Mina Park distinct from Aunty Mina Alvarez.
- No resident exists only to teach Milo a lesson, validate his theory or reward a good choice.

## 8. Acceptance criteria for the playable pass

The playable pass should not be called release-ready until:

- Every existing resident label has one approved profile and a reviewed name.
- All three seed sets have been tested through the normal Chapter 2 flow.
- Desktop and mobile views show the selected residents clearly without confusing them with the main cast.
- The refuge identifies saved residents individually and does not include residents who were lost.
- The same seed, save and reload preserve the same resident identities and outcomes.
- Existing rescue movement, action count, tide timing, Witness penalties, exit rules and companion support are unchanged.
- The new writing creates at least one meaningful, resident-specific decision or consequence, rather than only adding biography text.
- Existing Chapter 2, Chapter 3, ending, save migration and full-campaign tests continue to pass.

**Review gate:** The histories, objects and demands in this document are proposals. Approve, revise or reject them before treating any of them as canon or adding them to playable dialogue.
