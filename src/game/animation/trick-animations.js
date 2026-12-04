export const frontsideBrake = {
    clip: `Brake Frontside`,
    speed: 1.4,
    drive: [
      [0.25, 0],
      [0.2917, 0.0237],
      [0.3333, 0.0571],
      [0.375, 0.0771],
      [0.4167, 0.0962],
      [0.4583, 0.1172],
      [0.5, 0.1385],
      [0.5417, 0.1583],
      [0.5833, 0.1747],
      [0.625, 0.1858],
      [0.6667, 0.1899],
    ],
  };

export const mountBoard = {
  clip: `Jump on Board`,
  speed: 1.2,
  fade: 0.15,
  ease: 0.15,
  start: 0,
  pushes: [
    [0, 0],
    [0.08, 0.3],
    [0.15, 1.2],
    [0.18, 2.1],
    [0.25, 2.9],
    [0.28, 3],
    [0.44, 3],
    [0.5, 3.9],
  ],
  onDeck: 0.92,
  lift: 0.66,
};

export const pushClip = { clip: `Push`, start: 0.3, down: 0.5833, up: 0.875 };

export const grabTransition = 0.1;

export const standingPivotClip = `Stand Pivot`;

export const trickAnimations = {
    Jump: {
      clips: [`Ollie`],
      speed: 1,
      transition: 0.25,
      fadeout: 0,
      loop: false,
    },
    DarkEnter: {
      clips: [`Dark Enter`],
      speed: 1,
      transition: 0.25,
      fadeout: 0,
      loop: false,
    },
    DarkExit: {
      clips: [`Dark Exit`],
      speed: 1,
      transition: 0.25,
      fadeout: 0,
      loop: false,
    },
    CasperEnter: {
      clips: [`Casper Enter`],
      speed: 1,
      transition: 0.2,
      fadeout: 0,
      loop: false,
    },
    CasperExit: {
      clips: [`Casper Exit`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    NoseCasperEnter: {
      clips: [`Nose Casper Enter`],
      speed: 1,
      transition: 0.2,
      fadeout: 0,
      loop: false,
    },
    NoseCasperExit: {
      clips: [`Nose Casper Exit`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    PrimoEnter: {
      clips: [`Primo Enter`],
      speed: 1,
      transition: 0.2,
      fadeout: 0,
      loop: false,
    },
    PrimoExit: {
      clips: [`Primo Exit`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    FlipKick: {
      clips: [`Kickflip`],
      speed: 1.15,
      transition: 0.25,
      fadeout: 0,
      loop: false,
    },
    Flip360: {
      clips: [`360 Flip`],
      speed: 1.3,
      transition: 0.25,
      fadeout: 0,
      loop: false,
    },
    FlipImpossible: {
      clips: [`Impossible`],
      speed: 1.1,
      transition: 0.25,
      fadeout: 0,
      loop: false,
    },
    FlipHard: {
      clips: [`Hardflip`],
      speed: 1,
      transition: 0.25,
      fadeout: 0,
      loop: false,
    },
    FlipShuv360: {
      clips: [`360 Shuv`],
      speed: 1.3,
      transition: 0.25,
      fadeout: 0,
      loop: false,
    },
    FlipVarialKick: {
      clips: [`Varial Kickflip`],
      speed: 1.15,
      transition: 0.25,
      fadeout: 0,
      loop: false,
    },
    GrabMethod: {
      clips: [`Method`],
      speed: 1,
      transition: grabTransition,
      fadeout: 0,
      loop: true,
    },
    GrabMethodEnter: {
      clips: [`Method Intro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabMethodExit: {
      clips: [`Method Outro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabMute: {
      clips: [`Mute`],
      speed: 1,
      transition: grabTransition,
      fadeout: 0,
      loop: true,
    },
    GrabMuteEnter: {
      clips: [`Mute Intro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabMuteExit: {
      clips: [`Mute Outro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabStalefish: {
      clips: [`Stalefish`],
      speed: 1,
      transition: grabTransition,
      fadeout: 0,
      loop: true,
    },
    GrabStalefishEnter: {
      clips: [`Stalefish Intro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabStalefishExit: {
      clips: [`Stalefish Outro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabJudo: {
      clips: [`Judo`],
      speed: 1,
      transition: grabTransition,
      fadeout: 0,
      loop: true,
    },
    GrabJudoEnter: {
      clips: [`Judo Intro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabJudoExit: {
      clips: [`Judo Outro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabIndy: {
      clips: [`Indy`],
      speed: 1,
      transition: grabTransition,
      fadeout: 0,
      loop: true,
    },
    GrabIndyEnter: {
      clips: [`Indy Intro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabIndyExit: {
      clips: [`Indy Outro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabCrossbone: {
      clips: [`Crossbone`],
      speed: 1,
      transition: grabTransition,
      fadeout: 0,
      loop: true,
    },
    GrabCrossboneEnter: {
      clips: [`Crossbone Intro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabCrossboneExit: {
      clips: [`Crossbone Outro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabNose: {
      clips: [`Nose Grab`],
      speed: 1,
      transition: grabTransition,
      fadeout: 0,
      loop: true,
    },
    GrabNoseEnter: {
      clips: [`Nose Grab Intro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabNoseExit: {
      clips: [`Nose Grab Outro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabTail: {
      clips: [`Tail Grab`],
      speed: 1,
      transition: grabTransition,
      fadeout: 0,
      loop: true,
    },
    GrabTailEnter: {
      clips: [`Tail Grab Intro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabTailExit: {
      clips: [`Tail Grab Outro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabTuckKnee: {
      clips: [`Tuck Knee`],
      speed: 1,
      transition: grabTransition,
      fadeout: 0,
      loop: true,
    },
    GrabTuckKneeEnter: {
      clips: [`Tuck Knee Intro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabTuckKneeExit: {
      clips: [`Tuck Knee Outro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabMelon: {
      clips: [`Melon`],
      speed: 1,
      transition: grabTransition,
      fadeout: 0,
      loop: true,
    },
    GrabMelonEnter: {
      clips: [`Melon Intro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    GrabMelonExit: {
      clips: [`Melon Outro`],
      speed: 1,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    Bonk: {
      clips: [`Soft Hit`],
      speed: 1,
      transition: 0.1,
      fadeout: 0,
      loop: false,
    },
    BonkCrouched: {
      clips: [`Hard Hit`],
      speed: 1,
      transition: 0.1,
      fadeout: 0,
      loop: false,
    },
    Wallplant: {
      clips: [`Wallkick`],
      speed: 1,
      transition: 0.08,
      fadeout: 0,
      loop: false,
    },
    FootStop: {
      clips: [frontsideBrake.clip],
      speed: frontsideBrake.speed,
      transition: 0.2,
      fadeout: 0,
      loop: false,
    },
    OffBoardEnter: {
      clips: [`Step Off`],
      speed: 1.3,
      transition: 0.15,
      fadeout: 0,
      loop: false,
    },
    OffBoardIdle: {
      clips: [`Stand Idle`],
      speed: 1,
      transition: 0.25,
      fadeout: 0,
      loop: true,
    },
    OffBoardPivot: {
      clips: [standingPivotClip],
      speed: 1,
      transition: 0.25,
      fadeout: 0,
      loop: true,
    },
    OffBoardPush: {
      clips: [mountBoard.clip],
      speed: mountBoard.speed,
      transition: mountBoard.fade,
      fadeout: 0,
      loop: false,
      start: mountBoard.start,
    },
    Land: {
      clips: [`Hard Landing 1`, `Hard Landing 2`],
      speed: 1,
      transition: 0.25,
      fadeout: 50,
      loop: false,
    },
    Push: {
      clips: [`Push`],
      speed: 1,
      transition: 0.25,
      fadeout: 100,
      loop: false,
    },
    PushKick: {
      clips: [pushClip.clip],
      speed: 1,
      transition: 0.2,
      fadeout: 100,
      loop: false,
      start: pushClip.start,
    },
    LandSmooth: {
      clips: [`Soft Landing 1`, `Soft Landing 2`],
      speed: 1,
      transition: 0.1,
      fadeout: 40,
      loop: false,
    },
    Brake: {
      clips: [`Slow Stop`],
      speed: 1,
      transition: 0.1,
      fadeout: 50,
      loop: false,
    },
  };

export const flipBySlot = {
    1: `FlipKick`,
    2: `Flip360`,
    3: `FlipImpossible`,
    4: `FlipHard`,
    5: `FlipShuv360`,
    0: `FlipVarialKick`,
  };

export const flipSlots = Object.keys(flipBySlot).map((slot) => (Number(slot) + 9) % 10);

export const stanceBySlot = { 8: `DarkEnter`, 9: `DarkExit`, 6: `CasperEnter`, 7: `CasperExit` };

export const trickForSlot = (slot) => flipBySlot[slot] ?? stanceBySlot[slot] ?? "Jump";

export function resolveStanceTransition(trick, stance) {
  return stance !== 2 && stance !== 3
    ? trick
    : trick === `CasperEnter`
      ? stance === 2
        ? `NoseCasperEnter`
        : `PrimoEnter`
      : trick === `CasperExit`
        ? stance === 2
          ? `NoseCasperExit`
          : `PrimoExit`
        : trick;
}
