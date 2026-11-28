---
layout: post
title: Road to Novelty
subtitle: System thinking for novel innovations
cover-img:
thumbnail-img:
share-img:
tags: [learning-journey, deep-learning]
author: dzungphieuluuky
---
Most people talk about research breakthroughs as if they fall from the sky—a sudden lightning bolt of genius at 2 a.m. The more papers I read and the more experiments I run, the less I believe that myth. Novelty is rarely magic. More often, it is the byproduct of a **system**: a repeatable set of habits for questioning assumptions, shifting perspectives, and spotting structure where everyone else sees noise.

This post is a living playbook of heuristics I have been collecting on how genuinely novel ideas in deep learning are born—partly distilled from papers I admire, partly forged from my own physics and math instincts.

---

# Part I: Finding Where to Dig

## 1. Hunt for Unexamined Folklore

Whenever you read a paper and spot a technique dropped in without a crisp explanation of *why* it is there, stop and highlight it. You have probably found a research gap.

Unexplained choices usually fall into one of three buckets:

* **Collective wisdom:** It works empirically, so the entire field adopted it without ever deriving the underlying mechanism.
* **Cargo-culting:** The authors inherited it from an earlier codebase and never ablated whether it is still necessary.
* **Hidden intuition:** It felt "so obvious" that nobody stopped to interrogate whether it is actually optimal—or silently hurting performance.

Some of the cleanest papers in machine learning simply took a piece of unquestioned folklore—batch normalization, complex learning-rate heuristics, auxiliary clipping losses, or even KL anchors in RL—and asked, *"Wait, what happens if we actually understand this, or throw it away?"*

## 2. Unify Two "Separate" Methods to Find the Missing Middle

Whenever two wildly successful methods look different on the surface, write their equations side by side. Often, they are not rivals at all—they are two special cases of a single, more general framework.

Once you find the unifying equation, the real prize isn't just theoretical neatness; it's the **unexplored space between them**. Look at how *Stochastic Interpolants* unified diffusion models and flow matching under one mathematical roof, or how viewing SGD, Adam, and Muon as steepest descent under different matrix norms immediately suggests new optimizers tailored to neural network geometry. Unification turns isolated islands into a map—and maps show you where nobody has walked yet.

---

# Part II: Changing the Geometry of the Problem

## 3. Change the Coordinate System

One of the oldest tricks in physics is also one of the most underused in deep learning: if a problem looks hopelessly tangled in raw space, **don't solve it there—transform it first.**

Fourier transforms, Laplace transforms, Z-transforms, wavelets, spherical harmonics—these aren't just textbook exercises. A signal that looks chaotic and deeply coupled in raw time or pixel space often separates into clean, independent modes once you switch bases. Convolution becomes pointwise multiplication in frequency space; complex temporal patterns reveal simple periodic structure; high-frequency noise cleanly separates from low-frequency semantics.

Before throwing a bigger neural network at raw observations, ask: *Is there a coordinate system where the hard part of this problem becomes linear, sparse, or trivial?*

## 4. Supervise the Dynamics, Not Just the Snapshots

Most standard loss functions only compare *values*—did the model predict the right pixel, token, or Fourier coefficient at a given point? That leaves the model free to match the target points while behaving erratically everywhere in between.

Whenever you have a loss grounded in a closed-form representation—such as Fourier coefficients, spectral features, or continuous physical states—consider **supervising its derivatives as well**. Matching both a function and its rate of change (the core intuition behind *Sobolev training* and derivative matching) forces the model to respect smoothness, momentum, and local geometry. In domains like audio synthesis, video generation, physics simulation, or robotic control, supervising how quantities *evolve* often matters just as much as supervising where they land.

## 5. Turn Implicit Hacks into Explicit Objectives

If there is a single golden thread running through the best modern ML research, it is this: **take an idea that works through messy, implicit constraints and reformulate it into a direct, explicit objective.**

Implicit constraints force a model to learn the right behavior indirectly—usually making training fragile, opaque, and sensitive to hyperparameters. Explicit objectives tell the model *exactly* what to predict. You can see this pattern repeating across generative modeling:

* **Noise prediction (Diffusion) → Velocity fields (Flow Matching):** Early diffusion models learned to predict local noise at every step, nudging samples back toward the data distribution indirectly. Flow matching reframed the problem cleanly: learn a direct **velocity field** $v_t(x)$ at every point so an ODE can transport noise straight into data along simpler, straighter paths.
* **Consistency Models → MeanFlow:** Consistency models enabled few-step generation by enforcing an *implicit* self-consistency constraint across adjacent points on an ODE trajectory—effective, but notoriously finicky and opaque to train. **MeanFlow** replaces that indirect constraint by learning the **average velocity field** directly across an interval, letting the model jump straight to the final state under a clean, explicit objective.
* **An open frontier — replacing EMA targets:** Exponential Moving Average (EMA) networks are everywhere: self-supervised learning (BYOL, DINO, JEPA), reinforcement learning target networks, and consistency training. EMA prevents collapse and stabilizes bootstrapping, yet it still feels like a clever engineering crutch—chasing a slowly lagging shadow of yourself instead of optimizing a transparent, self-contained objective. Finding a truly principled replacement for EMA targets remains one of the most tempting open problems on my radar.

## 6. Push Assumptions to Their Extremes

Physicists love taking limits: let the speed of light $c \to \infty$, let Planck's constant $\hbar \to 0$, let particle count $N \to \infty$. Pushing a variable to an extreme strips away secondary clutter and exposes the true skeleton of a system.

The same trick works wonders in deep learning. Pick a standard hyperparameter or architectural assumption and push it to $0$ or $\infty$:

* What happens when discrete layers go to infinite depth? You discover **Neural ODEs**.
* What happens when network width goes to infinity? You uncover the **Neural Tangent Kernel (NTK)** and maximal update parameterization ($\mu$P).
* What happens when sampling steps collapse to $1$, or weights shrink to $1$ bit, or context length stretches to millions?

Every assumption hides an invisible fence around what we think is possible. Pushing parameters to the boundary is how you find out which fences are real physics—and which ones are just habit.

---

# Part III: Breaking Structural Bottlenecks

## 7. Replace Long Gradient Chains with Sampling

Backpropagating through long computational chains is a trap. Whether you are unrolling a recurrent network through hundreds of timesteps (BPTT), differentiating through a multi-step physics simulator, or backpropagating through an entire multi-step generative rollout, long gradient paths invite the same two enemies: **exploding/vanishing gradients** and crippling memory costs.

Whenever you find yourself tempted to differentiate through a long chain, look for a way to break it. **Monte Carlo simulation**, policy gradients (like REINFORCE and GRPO), score-function estimators, or local step-wise objectives let you estimate improvement without maintaining an unstable chain of partial derivatives across time. Trading exact-but-explosive gradients for noisy-but-stable local sampling is often the only way to scale to long horizons.

## 8. Invert the Arrow of the Problem

When forward progress stalls, try flipping the problem upside down. Some of the biggest breakthroughs in AI came from reversing a standard workflow:

* **Forward vs. reverse processes:** Diffusion models turned an impossible generation problem into a tractable one by starting with a trivial *destruction* process and learning its reverse.
* **Training compute vs. test-time compute:** Instead of cramming all intelligence into larger pre-training runs, reasoning models shifted compute to inference—letting a model *think* longer at test time.
* **Model-centric vs. data-centric inversion:** Everyone fixes the dataset and optimizes the weights. What happens when you fix the architecture and treat the *curriculum, synthetic data generator, or verification environment* as the object of optimization?

Whenever a field crowds onto one side of an equation, the opposite side is usually wide open.

## 9. Delete Before You Add (and Respect the Hardware)

Not every novel idea looks like a new loss term or an extra attention block. Sometimes the most radical innovation is **subtraction**—or realizing that the bottleneck isn't mathematical at all, it's physical.

Rich Sutton's *The Bitter Lesson* is a humbling reminder: hand-crafted heuristics that help at small scale often become handcuffs at large scale. Periodically ask what parts of a pipeline exist only to compensate for weaknesses that newer models or larger datasets have already outgrown.

Just as important: look down at the silicon. **FlashAttention** didn't change the math of attention by a single symbol—it simply respected the difference between fast on-chip SRAM and slow GPU HBM. Understanding where memory bandwidth, communication, or quantization actually hurts can unlock 10× breakthroughs that pure chalkboard theory will never see.

---

# Part IV: Expanding Your Idea Surface

## 10. Arbitrage Ideas Across Domains

Great ideas rarely belong to the subfield that invented them. Deep learning progresses in waves of cross-pollination:

* **NLP → Vision & Robotics:** Transformers jumped from text to patches (ViT) and straight into Vision-Language-Action (VLA) robot policies.
* **Vision → Robotics & Language:** Diffusion moved from generating images to modeling multimodal action distributions in *Diffusion Policy* and discrete text generation.
* **Audio & Speech → Everywhere:** Residual vector quantization and neural codecs from speech processing quietly became foundational tools for visual and action tokenization.

If you only read papers inside your own narrow benchmark, you are competing against thousands of people looking at the exact same puzzle pieces. Reading across speech, audio, video, NLP, vision, robotics, and representation learning lets you spot mature solutions in one room and carry them into another room that hasn't discovered them yet.

## 11. Collect "Useless" Advanced Mathematics

You cannot recognize a structure you have no name for. One of the highest-leverage long-term habits a researcher can build is studying branches of mathematics that have *no obvious connection* to your current project:

* **Koopman Operator Theory:** The magic of lifting nonlinear dynamical systems into a higher-dimensional space of observables where their evolution becomes *linear*.
* **Spectral Decomposition:** Understanding graphs, operators, and neural representations through their eigenvalues and dominant modes.
* **Differential Geometry:** Giving you the right language for curved manifolds, flows, geodesics, and why Euclidean straight lines aren't always the shortest path through latent space.
* **Information Geometry:** Teaching you that distance in *parameter space* is not the same as distance in *distribution space* (the insight behind Fisher metrics and natural gradients).

Most days, this math sits quietly on the shelf. Then one afternoon, you stare at a messy training curve or a stubborn optimization bug—and suddenly realize you already know the exact theorem that unlocks it.

---

# Closing Thoughts

Looking over these principles, none of them require waiting for inspiration to strike. They are active moves you can make on any problem in front of you: question the folklore, change the basis, supervise the derivatives, replace implicit hacks with explicit objectives, break long gradient chains, flip the direction of the problem, and borrow lenses from distant fields of math and science.

Novelty isn't a personality trait; it's a habit of refusing to look at a problem from only one angle. I'm sure this list will evolve—and probably contradict itself a few times—as I build more and get proven wrong more often. That, too, is part of the road.