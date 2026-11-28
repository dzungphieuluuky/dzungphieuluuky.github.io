---
layout: post
title: Learn All the Languages at Once
subtitle: What multilingual neural networks teach us about the human brain
cover-img:
thumbnail-img:
share-img:
tags: [learning, deep-learning, personal]
author: dzungphieuluuky
---

Here is a piece of folk wisdom almost everyone accepts without question: master your mother tongue before you touch a foreign one. Learn Vietnamese properly first. Only then start English. And whatever you do, never try learning two foreign languages at the same time—you will just tangle them up in your head.

I believed this for years. Then I spent time studying and training neural networks, and something strange jumped out at me: the machines that learn languages best do the exact opposite of what we tell humans to do.

A multilingual model like **XLM-R** (Conneau et al., 2020) does not master English first, then bolt on French, then move on to Swahili. It trains on a hundred languages *at once*—inside the same weights, inside the same training batches. And it outperforms the sequential approach, often by a wide margin.

This post is about what that gap between machine learning and human convention actually tells us—not as a loose metaphor, but as a set of concrete, evidence-backed principles.

Here is the map:

* [The bitter lesson of sequential learning](https://www.google.com/search?q=%23the-bitter-lesson-of-sequential-learning)
* [One shared space, not many](https://www.google.com/search?q=%23one-shared-space-not-many)
* [Interleaving: the difficulty that works](https://www.google.com/search?q=%23interleaving-the-difficulty-that-works)
* [The critical period is a softer wall than we think](https://www.google.com/search?q=%23the-critical-period-is-a-softer-wall-than-we-think)
* [Positive transfer, negative transfer](https://www.google.com/search?q=%23positive-transfer-negative-transfer)
* [The honest cost: capacity dilution](https://www.google.com/search?q=%23the-honest-cost-capacity-dilution)
* [Closing thoughts](https://www.google.com/search?q=%23closing-thoughts)
* [References](https://www.google.com/search?q=%23references)

---

## The bitter lesson of sequential learning

In machine learning, there is a notorious failure mode called **catastrophic forgetting** (McCloskey & Cohen, 1989; French, 1999). Train a neural network on Task A, then shift exclusively to Task B, and it does not merely stop improving at A—it actively erases A. The weights tuned for the first task get overwritten to minimize loss on the second (Kirkpatrick et al., 2017).

The effect is brutal when applied to languages. In a 2023 study on multilingual continual learning, researchers trained language models sequentially—one language at a time, mirroring traditional schooling. Compared to joint multilingual training, performance dropped by **4 to 17 F1 points**. As the model acquired later languages, it steadily overwrote the earlier ones.

Yet the same study confirmed the cure: when you train on languages **interleaved**—mixed together across batches—the forgetting largely evaporates. The network retains all of them, and languages begin reinforcing one another. As the authors concluded: *"Training a full model on all languages always performs best, outperforming training on one language at a time."*

Of course, human memory is far more resilient than gradient descent on raw weights. McCloskey and Cohen (1989) themselves pointed out that human forgetting is much gentler than the catastrophic collapse seen in artificial networks—learning English will not erase your Vietnamese. Still, developmental linguistics echoes the same underlying principle: infants raised with two languages simultaneously do not suffer confusion or linguistic delay; they hit developmental milestones right alongside monolingual peers (Werker & Byers-Heinlein, 2008).

The deeper takeaway lands cleanly: **strictly sequential, one-at-a-time learning is not a prerequisite for mastery.** In both silicon and biology, mixing beats strict isolation.

---

## One shared space, not many

Here is the most counterintuitive discovery from multilingual deep learning: when you train a single transformer on a hundred languages, it does not partition itself into a hundred isolated mini-brains. It organizes them into **one shared semantic space**—a unified geometric map where the Vietnamese word for "dog" and the English word for "dog" land right next to each other because they point to the same underlying concept.

This shared geometry is what powers *zero-shot cross-lingual transfer* in models like **mBERT** (Pires, Schlinger, & Garrette, 2019; Wu & Dredze, 2019) and **XLM-R** (Conneau et al., 2020). Fine-tune the model to classify sentiment in English, and it can immediately classify sentiment in Swahili without ever seeing a labeled Swahili example. Knowledge transfers because the languages are different surface projections of the same latent space.

Cognitive science and neuroimaging point in the same direction. Under Kroll and Stewart's (1994) **Revised Hierarchical Model**, bilinguals do not maintain two completely sealed-off mental worlds; they link separate lexicons to a single, shared conceptual store. Neuroimaging evidence supports this convergence: as second-language proficiency rises, L1 and L2 increasingly recruit **shared neural substrates** rather than operating as disjoint circuits (Perani & Abutalebi, 2005)—a pattern repeatedly reaffirmed in systematic reviews of the bilingual brain.

That brings a practical payoff most learners overlook: **learning a second language makes the third one cheaper.** Research on third-language acquisition consistently documents an additive advantage for bilinguals over monolinguals, driven by richer metalinguistic awareness and flexible learning strategies (Cenoz, 2003). The first foreign language is the steepest climb because you are wiring the shared multilingual machinery from scratch. Every language after that plugs into infrastructure you already built. That is not innate talent—it is transfer learning.

---

## Interleaving: the difficulty that works

Think back to almost any language class you have ever taken: a full week on past tense, a week on conditionals, a vocabulary chapter on food, then a chapter on travel. Cognitive psychologists call this **blocked practice**, and learners love it—because it feels smooth and effortless. By Friday, you feel like you have mastered the chapter.

That feeling of mastery is mostly an illusion.

Decades of memory research show that blocked practice inflates confidence while weakening long-term recall (Kornell & Bjork, 2008). When every exercise follows the same template, your brain shifts onto autopilot; you already know which rule to pull before you even read the prompt. The moment a real conversation or mixed exam forces you to choose the right structure on the fly, performance craters.

The alternative is **interleaving**—mixing distinct topics, tenses, or languages within the same study session. Interleaving feels noticeably clumsier and often lowers immediate practice scores, which is why Robert Bjork (1994) termed it a **desirable difficulty**. Yet on delayed tests, it wins decisively. In a landmark classroom study, Rohrer, Dedrick, and Stershic (2015) found that while blocked practice collapsed over time, interleaved practice proved remarkably resilient—stretching the test delay 30-fold (from 1 day to 30 days) caused interleaved scores to dip by less than a tenth. Follow-up research specifically on foreign-language grammar—Spanish verb conjugations—similarly found that interleaved schedules boosted long-term accuracy and transfer compared to blocking (Pan et al., 2019).

In deep learning, interleaving is not an optional study hack; it is literally the default training loop. Multilingual models never binge on French for a month before switching to German. They sample across languages every single batch, forcing the optimizer to continuously separate and align competing signals.

That flips the standard warning on its head. When people tell you *"Don't study two languages at once, you'll confuse yourself,"* they are misreading the friction. A mild sense of interference isn't proof that your brain is breaking—it is the desirable difficulty forcing your brain to actively discriminate between systems instead of sleepwalking through one.

---

## The critical period is a softer wall than we think

The strongest traditional defense of "front-load one language early" rests on the **Critical Period Hypothesis** (Lenneberg, 1967): the claim that once puberty hits, the biological window for native-like language acquisition slams shut. If the window really closed at twelve, racing to lock in one language cleanly before time ran out would look urgent.

Modern large-scale data tells a much more nuanced story.

In the largest study of its kind—analyzing roughly **670,000 English speakers**—Hartshorne, Tenenbaum, and Pinker (2018) confirmed that grammar-learning efficiency does eventually decline, but the turning point arrives far later than puberty: learning rates stay high until around **age 17 to 18** before tapering off. Even then, reaching high proficiency remains entirely possible; it simply takes more time because the rate drops, not because the ability disappears.

Meanwhile, the strict version of the hypothesis—that adults cannot reach high-level competence—has largely been abandoned. In fact, classic studies show that adults and older adolescents frequently learn *faster* than young children in the early stages of a new language, leveraging explicit reasoning, pattern recognition, and declarative memory (Snow & Hoefnagel-Höhle, 1978). What fades with age is mostly effortless, accent-free procedural fluency. Vocabulary acquisition, crucially, has no critical period at all.

The window is not a guillotine; it is a gentle slope that stays open across your entire adult life. Treating L1 mastery as an urgent prerequisite before a collapsing L2 deadline relies on an outdated cartoon of the science.

---

## Positive transfer, negative transfer

To keep this analogy honest, we have to look at when mixing languages *hurts*.

In multilingual ML, **positive transfer** occurs when shared structure—cognates, syntax, word order, or script—lets knowledge in one language boost another (Lin et al., 2019). That is why a model (or a human) who already speaks Spanish picks up Italian or Portuguese with remarkable speed.

**Negative transfer** is the flip side. When languages overlap too closely without clear boundaries, they collide—producing **negative interference** (Wang, Lipton, & Tsvetkov, 2020) and *language confusion*, where a model slips into the wrong language mid-sentence. Humans experience the exact same glitch: study Spanish and Italian side by side, and you will inevitably mix up false friends—like Spanish *embarazada* ("pregnant") and Italian *imbarazzata* ("embarrassed")—with occasionally mortifying results.

This is where the old intuition actually hides a grain of truth—just applied too broadly. Cross-lingual interference scales with surface similarity. Pairing two near-twins (Spanish and Italian, or Mandarin and Cantonese) at the exact same beginner stage invites constant collisions. Pairing typologically distant languages (say, Vietnamese and English, or Japanese and Spanish) produces far less cross-talk.

So the sharper rule isn't *"never learn two languages at once."* It is: **pair your languages deliberately.** Learning distant languages in parallel is surprisingly clean; learning near-identical ones simultaneously is where negative transfer actually bites.

---

## The honest cost: capacity dilution

Before this turns into unchecked hype, there is one more trade-off from deep learning we have to respect.

Multilingual models face a well-documented bottleneck known as the **curse of multilinguality**—or **capacity dilution** (Conneau et al., 2020; Arivazhagan et al., 2019). Every language you fold into a fixed-size model competes for the same finite pool of parameters. Up to a point, adding languages helps—especially for lower-resource languages riding on positive transfer. Push past that threshold without scaling up the model, however, and each language gets a thinner slice of representational capacity, dragging down peak performance even on high-resource languages.

Human cognition obeys the same budget constraint. You cannot scale up your brain's parameter count or buy extra hours in the day. Attention is finite, sleep is finite, and every new language competes for the same limited immersion time. Trying to juggle eight languages from scratch at once is not clever interleaving—it is guaranteed dilution.

Yet notice where the actual optimum sits. The ML evidence does **not** point to the extreme of *"one language in isolation until perfection."* Nor does it point to *"ten languages at once."* The sweet spot sits comfortably in between: **a small, deliberately chosen set of languages learned together**, where the gains from shared representation and interleaving comfortably outpace capacity dilution.

In practical terms, learning two or three languages concurrently is not just realistic—it may actively outperform the sequential grind.

---

## Closing thoughts

If a friend asked me today whether they should wait until they "master" one language before touching another, here is what I would tell them:

* **Drop the sequential myth.** Waiting to perfect L1 before starting L2 mimics blocked, sequential training—consistently the weakest schedule in both neural networks and cognitive psychology.
* **Learn a small set together.** Two or three languages in parallel hits the sweet spot where shared conceptual structure makes each additional language cheaper.
* **Treat mild confusion as a signal, not a stop sign.** Feeling friction when switching between languages is often desirable difficulty at work—forcing the exact discrimination that locks in long-term retention.
* **Stop fearing the clock.** The critical period is a gradual slope extending into late adolescence, not a cliff at puberty, and vocabulary stays open for life.
* **Respect similarity.** Pair distant languages (like Vietnamese and English) freely; stagger near-identical ones (like Spanish and Italian) unless you enjoy sorting out false friends.
* **Respect capacity dilution.** Your attention is a fixed-parameter model. Two or three languages can sharpen each other; a dozen will dilute you to nothing.

The machines that learn languages best do not seal each tongue inside its own box, finishing one before daring to open the next. They hold several in mind together, map them onto one shared space, and let each language sharpen the others. Maybe the human brain—the original neural network—was built to learn the same way.

---

## References

* Arivazhagan, N., Bapna, A., Firat, O., Lepikhin, D., Johnson, M., Krikun, M., Chen, M. X., Cao, Y., Foster, G., Cherry, C., Macherey, W., Chen, Z., & Wu, Y. (2019). Massively multilingual neural machine translation in the wild: Findings and challenges. *arXiv preprint arXiv:1907.05019*.
* Bjork, R. A. (1994). Memory and metamemory considerations in the training of human beings. In J. Metcalfe & A. P. Shimamura (Eds.), *Metacognition: Knowing about Knowing* (pp. 185–205). MIT Press.
* Cenoz, J. (2003). The additive effect of bilingualism on third language acquisition: A review. *International Journal of Bilingualism*, 7(1), 71–87.
* Conneau, A., Khandelwal, K., Goyal, N., Chaudhary, V., Wenzek, G., Guzmán, F., Grave, E., Ott, M., Zettlemoyer, L., & Stoyanov, V. (2020). Unsupervised cross-lingual representation learning at scale. *Proceedings of the 58th Annual Meeting of the Association for Computational Linguistics (ACL)*, 8440–8451.
* French, R. M. (1999). Catastrophic forgetting in connectionist networks. *Trends in Cognitive Sciences*, 3(4), 128–135.
* Hartshorne, J. K., Tenenbaum, J. B., & Pinker, S. (2018). A critical period for second language acquisition: Evidence from 2/3 million English speakers. *Cognition*, 177, 263–277.
* Kirkpatrick, J., Pascanu, R., Rabinowitz, N., Veness, J., Desjardins, G., Rusu, A. A., Milan, K., Quan, J., Ramalho, T., Grabska-Barwinska, A., Hassabis, D., Clopath, C., Kumaran, D., & Hadsell, R. (2017). Overcoming catastrophic forgetting in neural networks. *Proceedings of the National Academy of Sciences (PNAS)*, 114(13), 3521–3526.
* Kornell, N., & Bjork, R. A. (2008). Learning concepts and categories: Is spacing the "enemy of induction"? *Psychological Science*, 19(6), 585–592.
* Kroll, J. F., & Stewart, E. (1994). Category interference in translation and picture naming: Evidence for asymmetric connections between bilingual memory representations. *Journal of Memory and Language*, 33(2), 149–174.
* Lenneberg, E. H. (1967). *Biological Foundations of Language*. Wiley.
* Lin, Y.-H., Chen, C.-Y., Lee, J., Li, Z., Zhang, Y., Xia, M., Rijhwani, S., He, J., Zhang, Z., Ma, X., Anastasopoulos, A., Littell, P., & Neubig, G. (2019). Choosing transfer languages for cross-lingual learning. *Proceedings of the 57th Annual Meeting of the Association for Computational Linguistics (ACL)*, 3125–3135.
* McCloskey, M., & Cohen, N. J. (1989). Catastrophic interference in connectionist networks: The sequential learning problem. *Psychology of Learning and Motivation*, 24, 109–165.
* Pan, S. C., Tajran, J., Lovelett, J., Osuna, J., & Rickard, T. C. (2019). Does interleaved practice enhance foreign language learning? The effects of training schedule on Spanish verb conjugation skills. *Journal of Educational Psychology*, 111(7), 1172–1188.
* Perani, D., & Abutalebi, J. (2005). The neural basis of first and second language processing. *Current Opinion in Neurobiology*, 15(2), 202–206.
* Pires, T., Schlinger, E., & Garrette, D. (2019). How multilingual is multilingual BERT? *Proceedings of the 57th Annual Meeting of the Association for Computational Linguistics (ACL)*, 4996–5001.
* Rohrer, D., Dedrick, R. F., & Stershic, S. (2015). Interleaved practice improves mathematics learning. *Journal of Educational Psychology*, 107(3), 900–908.
* Snow, C. E., & Hoefnagel-Höhle, M. (1978). The critical period for language acquisition: Evidence from second language learning. *Child Development*, 49(4), 1114–1128.
* Wang, Z., Lipton, Z. C., & Tsvetkov, Y. (2020). On negative interference in multilingual models: Findings and a meta-learning treatment. *Proceedings of the 2020 Conference on Empirical Methods in Natural Language Processing (EMNLP)*, 4438–4450.
* Werker, J. F., & Byers-Heinlein, K. (2008). Bilingualism in infancy: First steps in perception and comprehension. *Trends in Cognitive Sciences*, 12(4), 144–151.
* Wu, S., & Dredze, M. (2019). Beto, Bentz, Becas: The surprising cross-lingual effectiveness of BERT. *Proceedings of the 2019 Conference on Empirical Methods in Natural Language Processing (EMNLP-IJCNLP)*, 833–844.