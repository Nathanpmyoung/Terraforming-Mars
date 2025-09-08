let titles = "";
let x = document.querySelectorAll('li.filterDiv');
let corporations_names = [
  "BEGINNER",
  "CREDICOR",
  "ECOLINE",
  "HELION",
  "MINING GUILD",
  "INTERPLAN. CINEMATICS",
  "INVENTRIX",
  "PHOBOLOG",
  "THARSIS REPUBLIC",
  "THORGATE",
  "U.N.M.I.",
  "TERACTOR",
  "SATURN SYSTEMS",
  "APHRODITE",
  "CELESTIC",
  "MANUTECH",
  "MORNING STAR",
  "VIRON",
  "CHEUNG SHING MARS",
  "POINT LUNA",
  "ROBINSON INDUSTRIES",
  "VALLEY TRUST",
  "VITOR",
  "ARIDOR",
  "ARKLIGHT",
  "POLYPHEMOS",
  "POSEIDON",
  "STORMCRAFT",
  "LAKEFRONT RESORTS",
  "PRISTAR",
  "SEPTEM TRIBUS",
  "TERRALABS",
  "UTOPIA",
  "FACTORUM",
  "MONS INSURANCE",
  "PHILARES",
  "ARCADIAN COMMUNITIES",
  "RECYCLON",
  "SPLICE"
];


function generateHand(type) {
  //clear all cards
  for (i = 0; i < x.length; i++) {
    x[i].style.display = "none";
  }

  document.getElementById("link-setup").classList.remove("disabled-link");

  //display different amount of cards depending on the type

  if (type === "project") {  
    displayCards(1,0,0);
  } else if (type === "opening hand") {
    displayCards(10,2,4);
  } else if (type === "draft") {
    displayCards(4,0,1);
  }
}


function displayCards(numberOfProjects, numberOfCorporations, numberOfPreludes) {

  var url = "https://ssimeonoff.github.io/cards-list";

  titles_corporations = "";
  titles_projects = "";
  titles_preludes = "";


  //corporations
  query_corporations = ".corporation.standard"
  if (document.querySelectorAll(".active.corporate-icon").length > 0) {
    query_corporations = query_corporations + ", .corporation.corporate"
  }
  if (document.querySelectorAll(".active.venus-icon").length > 0) {
    query_corporations = query_corporations + ", .corporation.venusNext"
  }
  if (document.querySelectorAll(".active.prelude-icon").length > 0) {
    query_corporations = query_corporations + ", .corporation.prelude"
  }
  if (document.querySelectorAll(".active.colonies-icon").length > 0) {
    query_corporations = query_corporations + ", .corporation.colonies"
  }
  if (document.querySelectorAll(".active.turmoil-icon").length > 0) {
    query_corporations = query_corporations + ", .corporation.turmoil"
  }
  if (document.querySelectorAll(".active.promo-icon").length > 0) {
    query_corporations = query_corporations + ", .corporation.promo"
  }
  corporations = document.querySelectorAll(query_corporations);
  corporations_numbers = generateArray(numberOfCorporations, corporations.length)
  if(numberOfCorporations > 0){
    for (i=0; i<2; i++) {
      //display the 2 corporations
      $(corporations[corporations_numbers[i]]).fadeIn(0);
      //append the ids to the url
      url = url +  corporations[corporations_numbers[i]].id;
      corporation_id = corporations[corporations_numbers[i]].id.substring(5,7);
      titles_corporations = titles_corporations + corporations_names[parseInt(corporation_id)] + "<br>";
    }
  }

// projects
  query_projects = ".filterDiv.standard.automated, .filterDiv.standard.active, .filterDiv.standard.events";
  if (document.querySelectorAll(".active.corporate-icon").length > 0) {
    query_projects = query_projects + ", .filterDiv.corporate.automated, .filterDiv.corporate.active, .filterDiv.corporate.events"
  }
  if (document.querySelectorAll(".active.venus-icon").length > 0) {
    query_projects = query_projects + ", .filterDiv.venusNext.automated, .filterDiv.venusNext.active, .filterDiv.venusNext.events"
  }
  if (document.querySelectorAll(".active.prelude-icon").length > 0 && numberOfPreludes > 0) {
    query_projects = query_projects + ", .filterDiv.prelude.automated, .filterDiv.prelude.active, .filterDiv.prelude.events"
    //preludes
    preludes = document.querySelectorAll(".prelude-card")
    preludes_numbers = generateArray(numberOfPreludes, preludes.length)
    for (i=0; i<4; i++) {
      //display the 4 preludes
      $(preludes[preludes_numbers[i]]).fadeIn(0);
      //append the ids to the url
      url = url +  preludes[preludes_numbers[i]].querySelector(".number").textContent;
      titles_preludes = titles_preludes + preludes[preludes_numbers[i]].querySelector(".title").textContent + "<br>";
    }
  }
  if (document.querySelectorAll(".active.colonies-icon").length > 0) {
    query_projects = query_projects + ", .filterDiv.colonies.automated, .filterDiv.colonies.active, .filterDiv.colonies.events"
  }
  if (document.querySelectorAll(".active.turmoil-icon").length > 0) {
    query_projects = query_projects + ", .filterDiv.turmoil.automated, .filterDiv.turmoil.active, .filterDiv.turmoil.events"
  }
  if (document.querySelectorAll(".active.promo-icon").length > 0) {
    query_projects = query_projects + ", .filterDiv.promo.automated, .filterDiv.promo.active, .filterDiv.promo.events"
  }

  projects = document.querySelectorAll(query_projects);
  projects_numbers = generateArray(numberOfProjects, projects.length)

  for (i=0; i<numberOfProjects; i++) {
    //display the 10 projects
    $(projects[projects_numbers[i]]).fadeIn(0);
    //append the ids to the url
    url = url +  projects[projects_numbers[i]].querySelector(".number").textContent;
    titles_projects = titles_projects + projects[projects_numbers[i]].querySelector(".title").textContent + "<br>"
    projectInformation(titles_projects);
  }

  //updating the link and the titles
  document.getElementById("titles_corporations").innerHTML = titles_corporations;
  document.getElementById("titles_projects").innerHTML = titles_projects;
  document.getElementById("titles_preludes").innerHTML = titles_preludes;
  document.getElementById("link-setup").href = url;
}

function projectInformation(name){

  const apiKey = '61ff4908574af0f0624041d42dabe69b04b8b2a3';

  // Replace with the ID of the spreadsheet you want to access
  const spreadsheetID = '1M9DcRJvvATRM4_8p9qWbDBYVCoDu_flElDwv0TsFq7Y';

  // Replace with the range of cells you want to access (e.g., "A:C" to access the first three columns)
  const range = 'A:A';

  // Replace with the word you want to search for

  // Replace with the index of the column you want to search (0-based)
  const COLUMN_INDEX = 0;
  
  console.log("Searching for ${name}");
  findWord(spreadsheetID, range, apiKey, name);

}

// A function to find a word in a spreadsheet
async function findWord(spreadsheetID, range, apiKey, searchterm) {
  console.log(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetID}/values/${range}?key=${apiKey}`);
  const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetID}/values/${range}?key=${apiKey}`);
  const data = await response.json();
  console.log(data);
  for (const row of data.values) {
    if (row[COLUMN_INDEX] === SEARCH_WORD) {
      console.log(`Found "${SEARCH_WORD}" in row:`, row);
    }
  }
}

function filterFunction(id) {
  clickedElementID = document.getElementById(id);
  if (clickedElementID != null) {clickedElementID.classList.toggle("active");}
}

function generateArray(length, max) {
  var arr = [];
  while(arr.length < length){
      var randomnumber = Math.floor(Math.random()*max);
      if(arr.indexOf(randomnumber) > -1) continue;
      arr[arr.length] = randomnumber;
  }
  return arr
}
