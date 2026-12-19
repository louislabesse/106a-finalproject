window.PROJECT = {
  team: [
    {name:'Louis Labesse', initials:'LL', role:'Calibration & documentation', bio:'Mechanical engineering graduate student in product design. Louis collected hand–eye data, checked arm A with a ChArUco board and built the shared website and engineering logbook.', org:'UC Berkeley'},
    {name:'Paul Lee', initials:'PL', role:'Calibration & system integration', bio:'Student engineer focused on coordinating the two arms. Paul developed seat detection, camera-guided placement and the one-command cycle. He also built handover tracking and grip measurement.', org:'UC Berkeley'},
    {name:'Chaewon Baek', initials:'CB', role:'Perception & manipulation', bio:'Student engineer focused on vision-guided grasping. Chaewon integrated the workcell, aligned the wrist cameras and built the perception, trajectory and autonomous pickup software.', org:'UC Berkeley'},
    {name:'Léo Pouilly', initials:'LP', role:'Motion planning & validation', bio:'Student engineer focused on collision-aware motion. Léo recorded RGB-D test data, built and optimized the RRT-Connect planner and checked trajectories against simulated obstacles.', org:'UC Berkeley'},
    {name:'Kourosh Salahi', initials:'KS', role:'Supervising TA', org:'UC Berkeley'},
    {name:'Daniel Municio', initials:'DM', role:'Industry supervisor', org:'Foundry Robotics'}
  ],
  // Confirmed deliverables: Dec 11 and Dec 18. Other future dates are proposed.
  planStart:"2026-11-20", planEnd:"2026-12-18", snapshot:"2026-12-18",
  packages:[
  {
    "id": "wp1",
    "title": "Infrastructure & onboarding",
    "start": "2026-11-20",
    "end": "2026-12-06",
    "tasks": [
      {
        "id": "visit",
        "title": "Visit Foundry Robotics in Emeryville",
        "initial": "done",
        "date": "2026-11-20",
        "approx": false
      },
      {
        "id": "setup",
        "title": "Understand architecture, SSH, software and RViz setup",
        "initial": "done",
        "date": "2026-12-01",
        "approx": false
      },
      {
        "id": "website",
        "title": "Create collaborative project website",
        "initial": "done",
        "date": "2026-12-06",
        "approx": true,
        "note": "Website deployed; final submission is a separate deliverable."
      },
      {
        "id": "camera-streams",
        "title": "Restore camera streams and verify 30 Hz on all three ZED cameras",
        "initial": "done",
        "date": "2026-12-04",
        "approx": true,
        "note": "Colour, depth and intrinsics restored for wrist cameras; stale launch processes resolved."
      },
      {
        "id": "tf-conflict",
        "title": "Resolve ROS 2 TF frame conflict",
        "initial": "done",
        "date": "2026-12-04",
        "approx": true
      }
    ]
  },
  {
    "id": "wp2",
    "title": "Robot kinematics",
    "start": "2026-12-01",
    "end": "2026-12-10",
    "tasks": [
      {
        "id": "fk",
        "title": "Implement / verify forward kinematics",
        "initial": "done",
        "date": "2026-12-08",
        "approx": true
      },
      {
        "id": "ik",
        "title": "Implement / verify inverse kinematics",
        "initial": "done",
        "date": "2026-12-08",
        "approx": true
      },
      {
        "id": "frames",
        "title": "Validate robot coordinate frames and TCP poses",
        "note": "A pivot test found a roughly 20 mm tool offset. Repeat fixture calibration after inspection."
      }
    ]
  },
  {
    "id": "wp3",
    "title": "Wrist camera calibration",
    "start": "2026-12-01",
    "end": "2026-12-10",
    "tasks": [
      {
        "id": "wrist-capture",
        "title": "Acquire 30 calibration images per wrist camera at varied arm poses",
        "initial": "done",
        "date": "2026-12-04",
        "approx": true,
        "note": "Hand-eye report describes a fixed checkerboard; a later update reports switching to AprilGrid."
      },
      {
        "id": "handeye",
        "title": "Check wrist camera-to-end-link transformations",
        "initial": "done",
        "date": "2026-12-04",
        "approx": true,
        "note": "Initial check followed by an arm B mount correction and cross-camera registration."
      },
      {
        "id": "handeye-validation",
        "title": "Validate wrist hand-eye calibration accuracy",
        "initial": "done",
        "date": "2026-12-04",
        "approx": true,
        "note": "Reported error approximately 2 mm (Chaewon reports below 2 mm)."
      },
      {
        "id": "aprilgrid",
        "title": "Switch to large AprilGrid and resolve detection issues",
        "initial": "done",
        "date": "2026-12-04",
        "approx": true,
        "note": "Reported wrist reprojection error ~0.5 px."
      }
    ]
  },
  {
    "id": "wp4",
    "title": "Object perception & 3D localisation",
    "start": "2026-12-01",
    "end": "2026-12-18",
    "tasks": [
      {
        "id": "venv",
        "title": "Set up Python virtual environment and install PyTorch / AI library",
        "initial": "done",
        "date": "2026-12-04",
        "approx": true
      },
      {
        "id": "cable",
        "title": "Demonstrate Ethernet cable recognition using wrist camera",
        "initial": "done",
        "date": "2026-12-04",
        "approx": true,
        "note": "SAM3 detects the plug after manual cropping; automatic localisation is not yet validated."
      },
      {
        "id": "sam-cover",
        "title": "Validate SAM3 text-prompt segmentation of ignition cover",
        "initial": "done",
        "date": "2026-12-04",
        "approx": true,
        "note": "Prompt: metal cover with mounting holes; reported confidence 0.95 (not localisation accuracy)."
      },
      {
        "id": "cloud-crop",
        "title": "Isolate target 3D point cloud using SAM3 mask",
        "initial": "done",
        "date": "2026-12-04",
        "approx": true,
        "note": "Project depth points into RGB and retain points inside the mask."
      },
      {
        "id": "test-frames",
        "title": "Record depth/RGB test set and measure cover dimensions",
        "initial": "done",
        "date": "2026-12-04",
        "approx": true,
        "note": "10 arm A frames, 0.20–0.35 m, tilt 1–48°; ignition cover 74 × 98 × 14 mm; sprocket cover 72 × 64 × 21 mm."
      },
      {
        "id": "hsv-depth",
        "title": "Implement HSV and depth-based detection as backup"
      },
      {
        "id": "sam-eval",
        "title": "Evaluate SAM3 on recorded frames and select robust prompts"
      },
      {
        "id": "cable-tiles",
        "title": "Test 4 × 4 image tiling for small Ethernet plug localisation"
      },
      {
        "id": "pose",
        "title": "Estimate object pose and orientation in robot coordinates",
        "initial": "done",
        "date": "2026-12-08",
        "approx": true
      },
      {
        "id": "ruler-validation",
        "title": "Validate 3D localisation against ruler measurements"
      },
      {
        "id": "scout",
        "title": "Evaluate multi-view scouting and document false positives",
        "initial": "done",
        "date": "2026-12-16",
        "approx": true,
        "note": "Experimental only. Excluded due to false positives."
      }
    ]
  },
  {
    "id": "wp5",
    "title": "Overview camera calibration",
    "start": "2026-12-04",
    "end": "2026-12-07",
    "tasks": [
      {
        "id": "global-markers",
        "title": "Place and detect calibration board for overview camera",
        "initial": "done",
        "date": "2026-12-06",
        "approx": true
      },
      {
        "id": "overview-script",
        "title": "Update overview calibration script on Jetson and prepare synchronized streams",
        "initial": "done",
        "date": "2026-12-06",
        "approx": true
      },
      {
        "id": "overview-samples",
        "title": "Capture paired observations at 11 board positions",
        "initial": "done",
        "date": "2026-12-06",
        "approx": true
      },
      {
        "id": "global-transform",
        "title": "Solve and publish overview camera-to-world transform",
        "initial": "done",
        "date": "2026-12-06",
        "approx": true
      },
      {
        "id": "global-validation",
        "title": "Validate common frame across cameras",
        "initial": "done",
        "date": "2026-12-06",
        "approx": true,
        "note": "1.55 mm RMS over 11 positions."
      },
      {
        "id": "seat",
        "title": "Probe the engine rim and fit the seat plane",
        "initial": "done",
        "date": "2026-12-07",
        "approx": true
      }
    ]
  },
  {
    "id": "wp6",
    "title": "Grasping & motion planning",
    "start": "2026-12-04",
    "end": "2026-12-18",
    "tasks": [
      {
        "id": "gripper-fit",
        "title": "Resolve ignition cover grasp / gripper compatibility",
        "initial": "done",
        "date": "2026-12-08",
        "approx": true
      },
      {
        "id": "grasp",
        "title": "Select grasp candidates and approach poses",
        "initial": "done",
        "date": "2026-12-08",
        "approx": true
      },
      {
        "id": "collision",
        "title": "Test RRT-Connect paths against an independent collision checker",
        "initial": "done",
        "date": "2026-12-09",
        "approx": true
      },
      {
        "id": "pick",
        "title": "Demonstrate pick-and-place onto a mount",
        "initial": "done",
        "date": "2026-12-16",
        "approx": true,
        "note": "Full cycles demonstrated. Placement tolerance remains open."
      },
      {
        "id": "home",
        "title": "Add checked HOME paths for both arms",
        "initial": "done",
        "date": "2026-12-16",
        "approx": true
      },
      {
        "id": "accuracy",
        "title": "Evaluate placement against the 3 mm limit",
        "initial": "active",
        "note": "2.2 mm by showcase. The Dec 18 correction yielded 4.0 mm at a new position. Consistent compliance remains open."
      },
      {
        "id": "inspect",
        "title": "Inspect arm B after contact and repeat fixture calibration"
      }
    ]
  },
  {
    "id": "wp7",
    "title": "Integration, presentation & final website",
    "start": "2026-12-08",
    "end": "2026-12-18",
    "tasks": [
      {
        "id": "presentation",
        "title": "Prepare and deliver progress presentation — Friday, December 11",
        "initial": "done",
        "date": "2026-12-11",
        "approx": false
      },
      {
        "id": "generalize",
        "title": "Review generalization beyond the ignition cover"
      },
      {
        "id": "bimanual",
        "title": "Explore mount-free bimanual mating (stretch goal)"
      },
      {
        "id": "final",
        "title": "Record demonstration and document results",
        "initial": "active"
      },
      {
        "id": "website-submit",
        "title": "Finalize and submit project website — Friday, December 18"
      },
      {
        "id": "handover",
        "title": "Evaluate moving-hand tracking for handover",
        "initial": "active"
      }
    ]
  }
],
 milestones:[
  {
    "date": "2026-11-20",
    "title": "Industrial site visit",
    "task": "visit"
  },
  {
    "date": "2026-12-01",
    "title": "Technical kickoff",
    "task": "setup"
  },
  {
    "date": "2026-12-04",
    "title": "Three cameras operational at 30 Hz",
    "task": "camera-streams",
    "approx": true
  },
  {
    "date": "2026-12-04",
    "title": "Initial wrist hand-eye check",
    "task": "handeye-validation",
    "approx": true
  },
  {
    "date": "2026-12-04",
    "title": "SAM3 segmentation and isolated 3D point cloud",
    "task": "cloud-crop",
    "approx": true
  },
  {
    "date": "2026-12-06",
    "title": "Overview registered · 1.55 mm RMS",
    "task": "global-validation"
  },
  {
    "date": "2026-12-07",
    "title": "Probe the engine rim and fit the seat plane",
    "task": "seat"
  },
  {
    "date": "2026-12-09",
    "title": "Test RRT-Connect paths against an independent collision checker",
    "task": "collision"
  },
  {
    "date": "2026-12-11",
    "title": "Showcase · camera feedback reduced placement error from 9.0 to 2.2 mm",
    "task": "presentation",
    "deadline": true
  },
  {
    "date": "2026-12-16",
    "title": "Full pick-and-place cycles · tolerance still open",
    "task": "pick"
  },
  {
    "date": "2026-12-16",
    "title": "Add checked HOME paths for both arms",
    "task": "home"
  },
  {
    "date": "2026-12-18",
    "title": "Single-command cycle and 4.0 mm corrected trial", "task": "pick"
  },
  { "date":"2026-12-18", "title": "Final project website submission",
    "task": "website-submit",
    "deadline": true
  }
]
};