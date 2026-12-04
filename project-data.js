window.PROJECT = {
  team: [
    {name:'Louis Labesse', initials:'LL', role:'Student engineer', org:'UC Berkeley'},
    {name:'Paul Lee', initials:'PL', role:'Student engineer', org:'UC Berkeley'},
    {name:'Chaewon Baek', initials:'CB', role:'Student engineer', org:'UC Berkeley'},
    {name:'Léo Pouilly', initials:'LP', role:'Student engineer', org:'UC Berkeley'},
    {name:'Kourosh Salahi', initials:'KS', role:'Supervising TA', org:'UC Berkeley'},
    {name:'Daniel Municio', initials:'DM', role:'Industry supervisor', org:'Foundry Robotics'}
  ],
  // Dates after Dec 4 are illustrative planning dates; edit when the deadline is known.
  planStart:'2026-11-20', planEnd:'2026-12-18', snapshot:'2026-12-04',
  packages:[
    {id:'wp1', title:'Infrastructure & onboarding', start:'2026-11-20', end:'2026-12-01', tasks:[
      {id:'visit',title:'Visit Foundry Robotics in Emeryville',initial:'done',date:'2026-11-20'},
      {id:'setup',title:'Understand architecture, SSH, software and RViz setup',initial:'done',date:'2026-12-01'},
      {id:'website',title:'Create collaborative project website'}]},
    {id:'wp2',title:'Robot kinematics',start:'2026-12-01',end:'2026-12-07',tasks:[
      {id:'fk',title:'Implement / verify forward kinematics'}, {id:'ik',title:'Implement / verify inverse kinematics'}, {id:'frames',title:'Validate robot coordinate frames and TCP poses'}]},
    {id:'wp3',title:'Wrist camera calibration',start:'2026-12-01',end:'2026-12-07',tasks:[
      {id:'wrist-capture',title:'Acquire 30 ArUco images per wrist camera using freedrive',initial:'done',date:'2026-12-04',approx:true},
      {id:'handeye',title:'Estimate camera-to-robot transformations'}, {id:'handeye-validation',title:'Validate hand-eye calibration accuracy'}]},
    {id:'wp4',title:'Object perception',start:'2026-12-01',end:'2026-12-09',tasks:[
      {id:'venv',title:'Set up Python virtual environment and install PyTorch / AI library',initial:'done',date:'2026-12-04',approx:true},
      {id:'cable',title:'Demonstrate Ethernet cable recognition using wrist camera',initial:'done',date:'2026-12-04',approx:true},
      {id:'pose',title:'Estimate object pose and orientation in robot coordinates'}]},
    {id:'wp5',title:'Global camera calibration',start:'2026-12-04',end:'2026-12-08',tasks:[
      {id:'global-markers',title:'Place and detect ArUco markers for overview camera',initial:'active'},
      {id:'global-transform',title:'Estimate overview camera-to-world transform'}, {id:'global-validation',title:'Validate common frame across cameras'}]},
    {id:'wp6',title:'Grasping & motion planning',start:'2026-12-08',end:'2026-12-14',tasks:[
      {id:'grasp',title:'Select grasp candidates and approach poses'}, {id:'collision',title:'Plan collision-aware arm motion and verify safety'}, {id:'pick',title:'Demonstrate pick-and-place onto a mount'}]},
    {id:'wp7',title:'Integration & demonstration',start:'2026-12-14',end:'2026-12-18',tasks:[
      {id:'generalize',title:'Evaluate generalization across available assemblies'}, {id:'bimanual',title:'Explore mount-free bimanual mating (stretch goal)'}, {id:'final',title:'Record demonstration and document results'}]}
  ],
  milestones:[{date:'2026-11-20',title:'Industrial site visit',task:'visit'},{date:'2026-12-01',title:'Technical kickoff',task:'setup'},{date:'2026-12-04',title:'Initial perception proof of concept',task:'cable',approx:true},{date:'2026-12-08',title:'Common camera reference frame',task:'global-validation',planned:true},{date:'2026-12-14',title:'Pick-and-place demonstration',task:'pick',planned:true},{date:'2026-12-18',title:'Final integration & documentation',task:'final',planned:true}],
  gallery:[{file:'manip1.png',title:'Robotic cell / team at work'},{file:'manip2.png',title:'Hands-on manipulation'},{file:'manip3.png',title:'Experimental session'},{file:'manip4.png',title:'Robotic setup'},{file:'manip5.png',title:'Development session'},{file:'manip6.png',title:'Testing and integration'},{file:'rviz.png',title:'RViz robot model'},{file:'calibration.png',title:'ArUco calibration'},{file:'perception.png',title:'Object recognition'}]
};
