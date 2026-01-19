const links = document.querySelectorAll("#sidebar .nav-link");
let allRecipes = [];
let loader = document.getElementById("app-loading-overlay");
const searchInput = document.getElementById("search-input");
let currentContext = "";
// 3amlo 3shan amsk esm elcountry aw el category bta3ty
const pages = [
  [
    "header",
    "search-filters-section",
    "meal-categories-section",
    "all-recipes-section",
  ],
  ["products-section"],
  ["foodlog-section"],
];


const pageNames = ["meals", "products", "foodlog"];

links.forEach((link, index) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    window.history.pushState({}, "", "?tab=" + pageNames[index]);

    pages
      .flat()
      .forEach((id) => document.getElementById(id).classList.add("hidden"));
    document.getElementById("meal-details")?.classList.add("hidden");
    pages[index].forEach((id) =>
      document.getElementById(id).classList.remove("hidden"),
    );

    links.forEach((l) => {
      l.classList.remove("bg-emerald-50", "text-emerald-700");
      l.classList.add("text-gray-600", "hover:bg-gray-50");
      const span = l.querySelector("span");
      if (span) {
        span.classList.remove("font-semibold");
        span.classList.add("font-medium");
      }
    });
    link.classList.remove("text-gray-600", "hover:bg-gray-50");
    link.classList.add("bg-emerald-50", "text-emerald-700");
    const activeSpan = link.querySelector("span");
    if (activeSpan) {
      activeSpan.classList.remove("font-medium");
      activeSpan.classList.add("font-semibold");
    }

    if (index === 2) {
      updateFoodLogUI();
      if (typeof renderWeeklyChart === "function") renderWeeklyChart();
    }
  });
});

links[0].click();

async function allfunc() {
  loader.classList.remove("loading");

  try {
    await Promise.all([getAreas(), foodCategory(), getRecipes()]);
    loader.classList.add("loading");

    console.log("All data loaded successfully");
  } catch (error) {
    console.error(
      "Something went wrong while fetching the data. Please try again",
      error,
    );
  }
}
allfunc();

async function getAreas() {
  try {
    let response = await fetch(
      "https://nutriplan-api.vercel.app/api/meals/areas",
    );
    let dataArea = await response.json();
    displayAreas(dataArea.results);
  } catch (error) {
    console.error("Error fetching areas:", error);
  }
}

function displayAreas(list) {
  let cartona = `
    <button class="area-btn px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all shadow-sm">
      All Recipes
    </button>
  `;

  for (let i = 0; i < list.length; i++) {
    cartona += `
      <button class="area-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all">
        ${list[i].name}
      </button>
    `;
    if (list[i].name === "Egyptian") {
      break;
    }
  }
  document.getElementById("area").innerHTML = cartona;
  setupAreaClicks();
}

function setupAreaClicks() {
  const buttons = document.querySelectorAll("#area button");
  buttons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      buttons.forEach((b) => {
        b.className =
          "area-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all";
      });
      e.target.classList =
        "area-btn px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all shadow-sm";

      // بسميه حسب اسم البلد الي واقف عليها
      const areaName = e.target.innerText;

      if (areaName === "All Recipes") {
        getRecipes();
      } else {
        getRecipesByArea(areaName);
      }
    });
  });
}

async function getRecipesByArea(area) {
  try {
    currentContext = area; // 3amlha 3shan a update el-name ely t7t 3nd elrecipes 3laa 7sb ans mkhtar anhy country aw  category

    let response = await fetch(
      `https://nutriplan-api.vercel.app/api/meals/filter?area=${area}&page=1&limit=25`,
    );
    let data = await response.json();

    allRecipes = data.results || []; // عامل اراي فاضي عشام لو حصل ايرور او حاجة الموقع ميضربش هخليه ميعرضش حاجة بس
    displayRecipes(allRecipes);
  } catch (error) {
    console.log(`Error fetching recipes for ${area}:`, error);
  }
}

async function getRecipesByCategory(category) {
  try {
    currentContext = category; // 3amlha 3shan a update el-name ely t7t 3nd elrecipes 3laa 7sb ans mkhtar anhy country aw  category

    let response = await fetch(
      `https://nutriplan-api.vercel.app/api/meals/filter?category=${category}&page=1&limit=25`,
    );
    let data = await response.json();
    allRecipes = data.results || [];
    displayRecipes(allRecipes);
  } catch (error) {
    console.error(`Error fetching recipes for ${category}:`, error);
  }
}

// cat api and display
async function foodCategory() {
  try {
    let response = await fetch(
      "https://nutriplan-api.vercel.app/api/meals/categories",
    );
    let datacat = await response.json();
    displayCategories(datacat.results);
  } catch (error) {
    console.error("Error fetching categories:", error);
  }
}

function displayCategories(cat) {
  let cartona = "";
  for (let i = 0; i < cat.length; i++) {
    cartona += `
      <div class="category-item rounded-xl p-3 border cursor-pointer group transition-all"
           data-category="${cat[i].name}">
        <div class="flex items-center gap-2.5">
          <img 
              src="${cat[i].thumbnail}" 
              alt="${cat[i].name}" 
              class="w-9 h-9 rounded-lg object-cover group-hover:scale-110 transition-transform shadow-sm"
          />
          <div>
            <h3 class="text-sm font-bold text-gray-900">${cat[i].name}</h3>
          </div>
        </div>
      </div>
    `;
    if (cat[i].name === "Vegetarian") {
      break;
    }
  }
  document.getElementById("categories-grid").innerHTML = cartona;
  const cards = document.querySelectorAll(".category-item");
  for (let i = 0; i < cards.length; i++) {
    let remainder = i % 5;

    if (remainder === 0) {
      cards[i].classList.add("cat-pink");
    } else if (remainder === 1) {
      cards[i].classList.add("cat-green");
    } else if (remainder === 2) {
      cards[i].classList.add("cat-blue");
    } else if (remainder === 3) {
      cards[i].classList.add("cat-orange");
    } else {
      cards[i].classList.add("cat-gray");
    }
  }
  setupCategoryClicks();
}

function setupCategoryClicks() {
  const cards = document.querySelectorAll(".category-item");
  cards.forEach((card) => {
    card.addEventListener("click", (e) => {
      const categoryName = e.currentTarget.getAttribute("data-category");
      getRecipesByCategory(categoryName);
    });
  });
} // 3amlha 3shan tshgl elrecipes 3la 7sb elcat ely ana days 3leha

//recipe api and display
async function getRecipes() {
  try {
    // بنصفر الاسم عشان دي كل الوصفات
    currentContext = "";

    let response = await fetch(
      "https://nutriplan-api.vercel.app/api/meals/search?q=chicken&page=1&limit=25",
    );
    let datacat = await response.json();
    allRecipes = datacat.results;
    displayRecipes(allRecipes);
  } catch (error) {
    console.error("Error fetching Recipes:", error);
  }
}

//  search event and display
searchInput.addEventListener("input", function () {
  displayRecipes(allRecipes);
});

function displayRecipes(rec) {
  let term = searchInput.value.toLowerCase();
  let cartona = "";
  let count = 0;

  if (rec.length === 0) {
    document.getElementById("recipes-grid").innerHTML =
      '<p class="text-center text-gray-500 col-span-4 py-8">No recipes found.</p>';
    const countElement = document.getElementById("recipes-count");
    if (countElement) countElement.innerHTML = `Showing 0 recipes`;

    return; // 3amlha 3shan lma elapi yrg3 7aga ghlt nw2f elcode l7d hena w mydkolsh 3al cartona
  }

  for (let i = 0; i < rec.length; i++) {
    let name = rec[i].name ? rec[i].name.toLowerCase() : "";
    let category = rec[i].category ? rec[i].category.toLowerCase() : "";
    let area = rec[i].area ? rec[i].area.toLowerCase() : "";
    let id = rec[i].id;

    if (
      name.includes(term) ||
      category.includes(term) ||
      area.includes(term) ||
      id.includes(term)
    ) {
      count++;

      cartona += `
        <div onclick = openMealDetails(${rec[i].id}) class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
             data-meal-id="${rec[i].id}">
            <div class="relative h-48 overflow-hidden">
                <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                     src="${rec[i].thumbnail}"
                     alt="${rec[i].name}"
                     loading="lazy" />
                <div class="absolute bottom-3 left-3 flex gap-2">
                    <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">
                        ${rec[i].category || "Meal"}
                    </span>
                    <span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">
                        ${rec[i].area || "Global"}
                    </span>
                </div>
            </div>
            <div class="p-4">
                <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
                    ${rec[i].name}
                </h3>
                <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                    ${
                      rec[i].instructions
                        ? rec[i].instructions[0]
                        : "Delicious meal to try!"
                    }
                </p>
                <div class="flex items-center justify-between text-xs">
                    <span class="font-semibold text-gray-900">
                        <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                        ${rec[i].category || "Food"}
                    </span>
                    <span class="font-semibold text-gray-500">
                        <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                        ${rec[i].area || "Global"}
                    </span>
                </div>
            </div>
        </div>
      `;
    }
  }
  document.getElementById("recipes-grid").innerHTML = cartona;

  // تحديث الرقم وكتابة اسم البلد أو نوع الاكل
  const countElement = document.getElementById("recipes-count");
  if (countElement) {
    const label = currentContext ? ` ${currentContext}` : "";
    countElement.innerHTML = `Showing ${count}${label} recipes`;
  }
}

//  Grid/List Buttons
let btn1 = document.getElementById("list-view-btn");
let btn2 = document.getElementById("grid-view-btn");
let grid = document.getElementById("recipes-grid");

if (btn1 && btn2) {
  btn1.addEventListener("click", function () {
    grid.classList.remove("grid-cols-4");
    grid.classList.add("grid-cols-2");
    btn1.classList.remove("bg-white", "shadow-sm", "rounded-md");
    btn2.classList.remove("bg-white", "shadow-sm", "rounded-md");
    btn1.classList.add("bg-white", "shadow-sm", "rounded-md");
  });
  btn2.addEventListener("click", function () {
    grid.classList.add("grid-cols-4");
    grid.classList.remove("grid-cols-2");
    btn1.classList.remove("bg-white", "shadow-sm", "rounded-md");
    btn2.classList.remove("bg-white", "shadow-sm", "rounded-md");
    btn2.classList.add("bg-white", "shadow-sm", "rounded-md");
  });
}

// start meal deatils modal
async function openMealDetails(id) {
  let foodid = id;
  loader.classList.remove("loading");

  try {
    let response = await fetch(
      `https://nutriplan-api.vercel.app/api/meals/${id}`,
    );
    let data = await response.json();
    let meal = data.result;
    let ingredientsList = meal.ingredients.map(
      (i) => `${i.measure} ${i.ingredient}`,
    );
    let nutritionData = null;

    try {
      let nutriResponse = await fetch(
        `https://nutriplan-api.vercel.app/api/nutrition/analyze`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": "vFSiuuNmpS3KKYjXNXNn7LMIoYP4Ukgt5WDaCVDU",
          },
          body: JSON.stringify({
            title: meal.name,
            ingredients: ingredientsList,
          }),
        },
      );
      nutritionData = await nutriResponse.json();
      console.log("Nutrition Data Received:", nutritionData);
    } catch (nError) {
      console.error("Nutrition Fetch Failed:", nError);
    }

    const nutrition = nutritionData?.data?.perServing || {};
    const totals = nutritionData?.data?.totals || {};

    loader.classList.add("loading");

    if (!meal) return;

    let detailsSection = document.getElementById("meal-details");
    let allPagesArray = [].concat(...pages);
    // الconcat بياخد نسخة من كل الarrays و بيدمجهم ف اراي واحد
    for (let i = 0; i < allPagesArray.length; i++) {
      document.getElementById(allPagesArray[i]).classList.add("hidden");
    }
    detailsSection.classList.remove("hidden");

    // (Ingredients)
    let ingredientsCartona = "";
    if (meal.ingredients && meal.ingredients.length > 0) {
      meal.ingredients.forEach((item) => {
        let ingredientText = "";
        if (typeof item === "object") {
          ingredientText = `${item.measure} ${item.ingredient}`;
        }

        ingredientsCartona += `
            <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
                <input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300" />
                <span class="text-gray-700 font-medium">
                    ${ingredientText}
                </span>
            </div>
        `;
      });
    } else {
      ingredientsCartona =
        '<p class="text-gray-500 p-3">No ingredients listed.</p>';
    }

    //(Instructions)
    let instructionsCartona = "";
    if (meal.instructions && meal.instructions.length > 0) {
      meal.instructions.forEach((step, index) => {
        instructionsCartona += `
            <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
                <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
                    ${index + 1}
                </div>
                <p class="text-gray-700 leading-relaxed pt-2">
                    ${step}
                </p>
            </div>
        `;
      });
    } else {
      instructionsCartona =
        '<p class="text-gray-500 p-3">No instructions available.</p>';
    }

    // (video)
    let videoSrc = "";
    if (meal.youtube) {
      videoSrc = meal.youtube.replace("watch?v=", "embed/");
    }

    detailsSection.innerHTML = `
        <div class="max-w-7xl mx-auto">
          <button
            onclick="backToMeals()"
            id="back-to-meals-btn"
            class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors"
          >
            <i class="fa-solid fa-arrow-left"></i>
            <span>Back to Recipes</span>
          </button>

          <div class="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
            <div class="relative h-80 md:h-96">
              <img
                src="${meal.thumbnail}"
                alt="${meal.name}"
                class="w-full h-full object-cover"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
              <div class="absolute bottom-0 left-0 right-0 p-8">
                <div class="flex items-center gap-3 mb-3">
                  <span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">${meal.category}</span>
                  <span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">${meal.area}</span>
                </div>
                <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">
                  ${meal.name}
                </h1>
                
                <div class="flex items-center gap-6 text-white/90">
                  <span class="flex items-center gap-2">
                    <i class="fa-solid fa-clock"></i>
                    <span>30 min</span>
                  </span>
                  <span class="flex items-center gap-2">
                    <i class="fa-solid fa-utensils"></i>
                    <span id="hero-servings">${nutrition.servings || 4} servings</span>
                  </span>
                  <span class="flex items-center gap-2">
                    <i class="fa-solid fa-fire"></i>
                    <span id="hero-calories">${nutrition.calories} cal/serving</span>
                  </span>
                </div>

              </div>
            </div>
          </div>

          <div class="flex flex-wrap gap-3 mb-8">
            <button onclick="logMealBtn('${meal.name}', '${meal.thumbnail}', ${nutrition.calories || 0}, ${nutrition.protein || 0}, ${nutrition.carbs || 0}, ${nutrition.fat || 0})"
              class="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all"
              data-meal-id="${meal.id}"
            >
              <i class="fa-solid fa-clipboard-list"></i>
              <span>Log This Meal</span>
            </button>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div class="lg:col-span-2 space-y-8">
              
              <div class="bg-white rounded-2xl shadow-lg p-6">
                <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i class="fa-solid fa-list-check text-emerald-600"></i>
                  Ingredients
                  <span class="text-sm font-normal text-gray-500 ml-auto">
                    ${meal.ingredients.length} items
                  </span>
                </h2>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  ${ingredientsCartona}
                </div>
              </div>

              <div class="bg-white rounded-2xl shadow-lg p-6">
                <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i class="fa-solid fa-shoe-prints text-emerald-600"></i>
                  Instructions
                </h2>
                <div class="space-y-4">
                  ${instructionsCartona}
                </div>
              </div>

              ${
                videoSrc
                  ? `
              <div class="bg-white rounded-2xl shadow-lg p-6">
                <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i class="fa-solid fa-video text-red-500"></i>
                  Video Tutorial
                </h2>
                <div class="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
                  <iframe
                    src="${videoSrc}"
                    class="absolute inset-0 w-full h-full"
                    frameborder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                  >
                  </iframe>
                </div>
              </div>
              `
                  : ""
              } 
            </div>

            <div class="space-y-6">
              
              <div class="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <i class="fa-solid fa-chart-pie text-emerald-600"></i>
                  Nutrition Facts
                </h2>
                <div id="nutrition-facts-container">
                  <p class="text-sm text-gray-500 mb-4">Per serving</p>

                  <div class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl">
                    <p class="text-sm text-gray-600">Calories per serving</p>
                    <p class="text-4xl font-bold text-emerald-600">${nutrition.calories}</p>
                    <p class="text-xs text-gray-500 mt-1">Total: ${totals.calories} cal</p>
                  </div>

            <div class="space-y-4">
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
                        <span class="text-gray-700">Protein</span>
                      </div>
                      <span class="font-bold text-gray-900">${nutrition.protein}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-emerald-500 h-2 rounded-full" style="width: ${Math.min(nutrition.protein * 2, 100)}%"></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span class="text-gray-700">Carbs</span>
                      </div>
                      <span class="font-bold text-gray-900">${nutrition.carbs}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-blue-500 h-2 rounded-full" style="width: ${Math.min(nutrition.carbs, 100)}%"></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-purple-500"></div>
                        <span class="text-gray-700">Fat</span>
                      </div>
                      <span class="font-bold text-gray-900">${nutrition.fat}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-purple-500 h-2 rounded-full" style="width: ${Math.min(nutrition.fat * 2, 100)}%"></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-orange-500"></div>
                        <span class="text-gray-700">Fiber</span>
                      </div>
                      <span class="font-bold text-gray-900">${nutrition.fiber}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-orange-500 h-2 rounded-full" style="width: ${Math.min(nutrition.fiber * 2, 100)}%"></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-pink-500"></div>
                        <span class="text-gray-700">Sugar</span>
                      </div>
                      <span class="font-bold text-gray-900">12g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-pink-500 h-2 rounded-full" style="width: 24%"></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-red-500"></div>
                        <span class="text-gray-700">Saturated Fat</span>
                      </div>
                      <span class="font-bold text-gray-900">${totals.saturatedFat}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div class="bg-red-500 h-2 rounded-full" style="width: ${Math.min(totals.saturatedFat * 2, 100)}%"></div>
                    </div>
                    
                  </div>

                  <div class="mt-6 pt-6 border-t border-gray-100">
                    <h3 class="text-sm font-semibold text-gray-900 mb-3">
                      Other
                    </h3>
                    <div class="grid grid-cols-2 gap-3 text-sm">
                      <div class="flex justify-between">
                        <span class="text-gray-600">Cholesterol</span>
                        <span class="font-medium">${totals.cholesterol}mg</span>
                      </div>
                      <div class="flex justify-between">
                        <span class="text-gray-600">Sodium</span>
                        <span class="font-medium">${totals.sodium}mg</span>
                      </div>
                    </div>
                  </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
    `;

    window.scrollTo(0, 0);
  } catch (error) {
    console.error("Error loading meal details:", error);
  }
}

function backToMeals() {
  let mealDetails = document.getElementById("meal-details");
  mealDetails.classList.add("hidden");

  if (links.length > 0) {
    links[0].click();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function logMealBtn(name, img, cal, protein, carbs, fat) {
  const modal = document.getElementById("log-meal-modal");

  modal.innerHTML = `
    <div class="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
        <div class="flex items-center gap-4 mb-6">
            <img id="modal-meal-img" src="${img}" class="w-16 h-16 rounded-xl object-cover">
            <div>
                <h3 class="text-xl font-bold text-gray-900">Log This Meal</h3>
                <p id="modal-meal-name" class="text-gray-500 text-sm">${name}</p>
            </div>
        </div>

        <div class="mb-6">
            <label class="block text-sm font-semibold text-gray-700 mb-2">Number of Servings</label>
            <div class="flex items-center gap-3">
                <button onclick="servings(-0.5, ${cal}, ${protein}, ${carbs}, ${fat})" class="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                    <i class="fa-solid fa-minus text-gray-600"></i>
                </button>
                <input type="number" id="meal-servings" value="1" min="0.5" step="0.5" class="w-20 text-center text-xl font-bold border-2 border-gray-200 rounded-lg py-2">
                <button onclick="servings(0.5, ${cal}, ${protein}, ${carbs}, ${fat})" class="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                    <i class="fa-solid fa-plus text-gray-600"></i>
                </button>
            </div>
        </div>

        <div class="bg-emerald-50 rounded-xl p-4 mb-6">
            <div class="grid grid-cols-4 gap-2 text-center">
                <div><p class="text-lg font-bold text-emerald-600">${cal}</p><p class="text-xs text-gray-500">Calories</p></div>
                <div><p class="text-lg font-bold text-blue-600">${protein}g</p><p class="text-xs text-gray-500">Protein</p></div>
                <div><p class="text-lg font-bold text-amber-600">${carbs}g</p><p class="text-xs text-gray-500">Carbs</p></div>
                <div><p class="text-lg font-bold text-purple-600">${fat}g</p><p class="text-xs text-gray-500">Fat</p></div>
            </div>
        </div>

        <div class="flex gap-3">
            <button onclick="closeLogModal()" class="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold">Cancel</button>
            <button onclick="confirmLog('${name}', ${cal})" class="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold">Log Meal</button>
        </div>
    </div>`;

  modal.classList.remove("hidden");
}
function closeLogModal() {
  document.getElementById("log-meal-modal").classList.add("hidden");
}
function servings(amount) {
  const input = document.getElementById("meal-servings");
  let val = parseFloat(input.value) + amount; // عشان لو عندي كسور
  if (val >= 0.5) input.value = val;
}
function confirmLog(name, baseCal) {
  const logMealBtn = document.querySelector("#log-meal-modal .bg-white");
  const servings = document.getElementById("meal-servings").value;

  // تجميع البيانات من المودال الحالي (معالجة بسيطة عشان نجيب الأرقام من العناصر الملونة)
  const modal = document.getElementById("log-meal-modal");
  // بنفترض إن الترتيب هو: كالوري - بروتين - كارب - دهون (حسب دالة logMealBtn)
  // ملاحظة: لو البيانات مش بتظهر صح، لازم نمررها كباراميترز للدالة دي، بس خلينا نجرب السحب من الـ HTML الأول
  // عشان الدقة، الأفضل تخلي logMealBtn يبعت كل البيانات لـ confirmLog، بس ده تعديل سريع:

  // الحل الأضمن: نستخدم القيم اللي مبعوتة أصلاً ونضرب في الـ servings
  // هنحتاج نعدل logMealBtn عشان يبعت كل حاجة، أو نعتمد على الكود ده لو البيانات موجودة في DOM

  // خلينا نعتمد على القيم الأساسية ونضرب في الحصص:
  // بما إنك بتبعت baseCal بس، هنحاول نجيب الباقي من الـ DOM
  let protein = 0,
    carbs = 0,
    fat = 0;
  try {
    protein = parseFloat(modal.querySelector(".text-blue-600").innerText) || 0;
    carbs = parseFloat(modal.querySelector(".text-amber-600").innerText) || 0;
    fat = parseFloat(modal.querySelector(".text-purple-600").innerText) || 0;
  } catch (e) {}

  const totalCalories = Math.round(baseCal * servings);

  // إضافة اللوج باستخدام الدالة الجديدة
  quickLogMeal(
    name,
    document.getElementById("modal-meal-img").src,
    totalCalories,
    protein * servings,
    carbs * servings,
    fat * servings,
    "Recipe",
  );

  // شكل رسالة النجاح
  logMealBtn.innerHTML = `
        <div class="text-center py-8">
            <div class="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <i class="fa-solid fa-check text-4xl"></i>
            </div>
            <h3 class="text-2xl font-bold text-gray-900 mb-2">Meal Logged!</h3>
            <p class="text-gray-600 mb-4 px-4">
                ${name} (${servings} serving${servings > 1 ? "s" : ""}) has been added to your daily log.
            </p>
            <p class="text-emerald-600 font-bold text-xl mb-6">+${totalCalories} calories</p>
        </div>
    `;

  setTimeout(() => {
    closeLogModal();
  }, 1000);
}
// End meal deatils modal

// 4. Product Scanner Logic
const productInput = document.getElementById("product-search-input");
const productBtn = document.getElementById("search-product-btn");
const barcodeInput = document.getElementById("barcode-input");
const barcodeBtn = document.getElementById("lookup-barcode-btn");
const productsGrid = document.getElementById("products-grid");
const productsCount = document.getElementById("products-count");

// 1. Search by Name
productBtn.addEventListener("click", () => {
  const term = productInput.value;
  fetchProducts(term);
});

// Search by Name with Enter button
productInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    const term = productInput.value;
    fetchProducts(term);
  }
});

// Search by Barcode
barcodeBtn.addEventListener("click", () => {
  const code = barcodeInput.value;
  fetchProductByBarcode(code);
});

// Category Buttons
const productCategoryBtns = document.querySelectorAll(".product-category-btn");
productCategoryBtns.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const category = e.currentTarget.innerText.trim();
    fetchProducts(category);
  });
});

// --- Functions ---

async function fetchProducts(productName) {
  loader.classList.remove("loading");

  try {
    const response = await fetch(
      `https://nutriplan-api.vercel.app/api/products/search?q=${productName}&page=1&limit=24`,
    );
    const data = await response.json();

    displayProducts(data.results);
  } catch (error) {
    console.error("Error fetching products:", error);
    productsGrid.innerHTML = `<p class="text-center text-red-500 col-span-full">Error loading products. Please try again.</p>`;
  } finally {
    loader.classList.add("loading");
  }
}

async function fetchProductByBarcode(code) {
  loader.classList.remove("loading");

  try {
    const response = await fetch(
      `https://nutriplan-api.vercel.app/api/products/barcode/${code}`,
    );
    const data = await response.json();

    if (data.result) {
      displayProducts([data.result]);
    } else {
      productsGrid.innerHTML = `<p class="text-center text-gray-500 col-span-full py-12">No product found with this barcode.</p>`;
      if (productsCount) productsCount.innerText = "Showing 0 results";
    }
  } catch (error) {
    console.error("Error fetching barcode:", error);
    productsGrid.innerHTML = `<p class="text-center text-red-500 col-span-full">Error fetching product.</p>`;
  } finally {
    loader.classList.add("loading");
  }
}

function displayProducts(list) {
  currentProductsList = list;

  if (!list || list.length === 0) {
    productsGrid.classList.remove(
      "md:grid-cols-2",
      "lg:grid-cols-3",
      "xl:grid-cols-4",
      "gap-5",
    );

    productsGrid.innerHTML = `
      <div class="col-span-full w-full flex flex-col items-center justify-center py-10 text-center min-h-[50vh]">
        <div class="w-48 h-48 bg-gray-100 rounded-full flex items-center justify-center mb-8 transition-transform hover:scale-105 duration-300">
           <i class="fa-solid fa-box-open text-8xl text-gray-300"></i>
        </div>
        <h4 class="text-3xl font-bold text-gray-400 mb-3">No products found</h4>
        <p class="text-gray-500 max-w-sm mx-auto opacity-70 text-lg">
           We couldn't find what you're looking for. Try another keyword or category.
        </p>
      </div>`;

    if (productsCount) productsCount.innerText = "Showing 0 results";
    return;
  }

  productsGrid.classList.add(
    "md:grid-cols-2",
    "lg:grid-cols-3",
    "xl:grid-cols-4",
    "gap-5",
  );

  if (productsCount) productsCount.innerText = `Showing ${list.length} results`;

  let cartona = "";

  list.forEach((product, index) => {
    const title = product.name;

    const brand = product.brand;

    const image = product.image;

    const nutri = product.nutrients;

    const cals = nutri.calories;

    const fat = nutri.fat;

    const carbs = nutri.carbs;

    const protein = nutri.protein;

    const sugar = nutri.sugar;

    const salt = nutri.sodium;

    const score = product.nutritionGrade;

    const nova = product.novaGroup;

    let scoreColor = "bg-gray-400";
    if (score === "a") scoreColor = "bg-green-500";
    else if (score === "b") scoreColor = "bg-lime-500";
    else if (score === "c") scoreColor = "bg-yellow-500";
    else if (score === "d") scoreColor = "bg-orange-500";
    else if (score === "e") scoreColor = "bg-red-500";

    cartona += `
      <div 
        onclick="openProductDetails(${index})"
        class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group flex flex-col h-full border border-gray-100"
      >
        <div class="relative h-40 bg-gray-50 flex items-center justify-center overflow-hidden p-4">
          <img
            class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300 mix-blend-multiply"
            src="${image}"
            alt="${title}"
            loading="lazy"
            onerror="this.src='https://via.placeholder.com/150?text=No+Image'"
          />
          <div class="absolute top-2 left-2 ${scoreColor} text-white text-xs font-bold px-2 py-1 rounded uppercase shadow-sm">
            Nutri-Score ${score}
          </div>
          <div class="absolute top-2 right-2 bg-lime-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
            ${nova}
          </div>
        </div>

        <div class="p-4 flex-1 flex flex-col">
          <p class="text-xs text-emerald-600 font-semibold mb-1 truncate uppercase tracking-wider">
            ${brand}
          </p>
          <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 h-10 text-sm leading-snug group-hover:text-emerald-600 transition-colors" title="${title}">
            ${title}
          </h3>

          <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
            <span class="bg-gray-100 px-2 py-1 rounded whitespace-nowrap"><i class="fa-solid fa-weight-scale mr-1"></i>450</span>
            <span class="bg-gray-100 px-2 py-1 rounded whitespace-nowrap"><i class="fa-solid fa-fire mr-1"></i>${cals} kcal</span>
          </div>

          <div class="grid grid-cols-4 gap-1 text-center mt-auto">
            <div class="bg-emerald-50 rounded p-1.5">
              <p class="text-xs font-bold text-emerald-700">${protein}g</p>
              <p class="text-[10px] text-gray-500">Prot</p>
            </div>
            <div class="bg-blue-50 rounded p-1.5">
              <p class="text-xs font-bold text-blue-700">${carbs}g</p>
              <p class="text-[10px] text-gray-500">Carb</p>
            </div>
            <div class="bg-purple-50 rounded p-1.5">
              <p class="text-xs font-bold text-purple-700">${fat}g</p>
              <p class="text-[10px] text-gray-500">Fat</p>
            </div>
            <div class="bg-orange-50 rounded p-1.5">
              <p class="text-xs font-bold text-orange-700">${sugar}g</p>
              <p class="hidden text-xs font-bold text-orange-700">${salt}g</p>
              <p class="text-[10px] text-gray-500">Sug</p>
            </div>
          </div>
        </div>
      </div>
    `;
  });

  productsGrid.innerHTML = cartona;
}

function openProductDetails(index) {
  const product = currentProductsList[index];
  if (!product) return;

  const modal = document.getElementById("product-detail-modal");

  document.getElementById("modal-product-img").src = product.image;
  document.getElementById("modal-product-brand").innerText = product.brand;
  document.getElementById("modal-product-name").innerText = product.name;

  const nutri = product.nutrients;

  const cals = nutri.calories;
  const protein = nutri.protein;
  const carbs = nutri.carbs;
  const fat = nutri.fat;
  const sugar = nutri.sugar;
  const satFat = nutri.saturatedFat || 0;
  const fiber = nutri.fiber;
  const sodium = nutri.sodium;

  document.getElementById("modal-calories").innerText = Math.min(cals);
  document.getElementById("modal-protein").innerText =
    Math.min(protein).toFixed(1) + "g";
  document.getElementById("modal-carbs").innerText =
    Math.min(carbs).toFixed(1) + "g";
  document.getElementById("modal-fat").innerText =
    Math.min(fat).toFixed(1) + "g";
  document.getElementById("modal-sugar").innerText =
    Math.min(sugar).toFixed(1) + "g";
  document.getElementById("modal-fiber").innerText =
    Math.min(fiber).toFixed(1) + "g";
  document.getElementById("modal-salt").innerText =
    parseFloat(Math.min(sodium * 2.5)).toFixed(2) + "g";
  document.getElementById("modal-sat-fat").innerText = satFat.toFixed(1) + "g";

  // barrrrrsssss
  document.getElementById("modal-protein-bar").style.width =
    Math.min(protein * 2, 100) + "%";
  document.getElementById("modal-carbs-bar").style.width =
    Math.min(carbs, 100) + "%";
  document.getElementById("modal-fat-bar").style.width =
    Math.min(fat * 2, 100) + "%";
  document.getElementById("modal-sugar-bar").style.width =
    Math.min(sugar * 2, 100) + "%";

  // (Ingredients)
  const ingredientsText =
    product.ingredients || "No ingredients listed for this product.";
  document.getElementById("modal-ingredients").innerText = ingredientsText;

  //  Nutri-Score & NOVA
  const score = product.nutritionGrade.toUpperCase() || "E";
  const nova = product.novaGroup || 0;
  const nutriBadge = document.getElementById("modal-nutri-badge");
  const nutriDesc = document.getElementById("modal-nutri-desc");

  nutriBadge.innerText = score;
  let badgeColor = "#09c";
  let descText = "N";

  if (score === "A") {
    badgeColor = "#038141";
    descText = "Excellent";
  } else if (score === "B") {
    badgeColor = "#85bb2f";
    descText = "Good";
  } else if (score === "C") {
    badgeColor = "#fecb02";
    descText = "Average";
  } else if (score === "D") {
    badgeColor = "#ee8100";
    descText = "Poor";
  } else if (score === "E") {
    badgeColor = "#e63e11";
    descText = "Bad";
  }

  nutriBadge.style.backgroundColor = badgeColor;
  if (nutriDesc) nutriDesc.innerText = descText;

  // NOVA
  const novaBadge = document.getElementById("modal-nova-badge");
  const novaDesc = document.getElementById("modal-nova-desc");
  novaBadge.innerText = nova;

  let novaColor = "#09c";
  let novaText = "0";

  if (nova == 1) {
    novaColor = "#038141";
    novaText = "Unprocessed";
  } else if (nova == 2) {
    novaColor = "#fecb02";
    novaText = "Culinary";
  } else if (nova == 3) {
    novaColor = "#ee8100";
    novaText = "Processed";
  } else if (nova == 4) {
    novaColor = "#e63e11";
    novaText = "Ultra processed";
  }

  novaBadge.style.backgroundColor = novaColor;
  if (novaDesc) novaDesc.innerText = novaText;

  // log w close modal
  const logBtn = document.getElementById("btn-log-food");

  logBtn.onclick = () => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");

    const storedCal = Math.round(cals);
    const storedProtein = Math.round(protein);
    const storedcarb = Math.round(carbs);
    const storedfat = Math.round(fat);

    quickLogMeal(
      product.name,
      product.image,
      storedCal,
      storedProtein,
      storedcarb,
      storedfat,
      "Product",
    );
  };

  const closeBtns = document.querySelectorAll(".close-product-modal");
  closeBtns.forEach((btn) => {
    btn.onclick = () => {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    };
  });

  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

const date = document.getElementById("foodlog-date");
date.innerText = new Date().toLocaleDateString("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
});

const quickBtns = document.querySelectorAll(".quick-log-btn");
quickBtns[0].addEventListener("click", function () {
  links[0].click();
});
quickBtns[1].addEventListener("click", function () {
  links[1].click();
});

//  Food Log Logic

let loggedFoods = JSON.parse(localStorage.getItem("dailyLog")) || [];
const dailyTargets = {
  cal: 2000,
  pro: 50,
  carb: 250,
  fat: 65,
};

updateFoodLogUI();
renderWeeklyChart();

function quickLogMeal(name, img, cal, protein, carbs, fat, type) {
  const mealdata = {
    id: Date.now(),
    name: name,
    img: img,
    servings: 1,
    cal: Math.round(cal),
    protein: Math.round(protein),
    carbs: Math.round(carbs),
    fat: Math.round(fat),
    type: type,
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
  loggedFoods.push(mealdata);
  saveAndRefresh();
}

function clearAllLogs() {
  if (typeof Swal === "undefined") {
    if (confirm("Are you sure?")) {
      loggedFoods = [];
      saveAndRefresh();
    }
    return;
  }

  Swal.fire({
    title: "Clear Today's Log?",
    text: "This will remove all logged food items for today.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Yes, clear it!",
    cancelButtonText: "Cancel",
  }).then((result) => {
    if (result.isConfirmed) {
      loggedFoods = [];
      saveAndRefresh();
      Swal.fire({
        title: "Cleared!",
        icon: "success",
        timer: 1000,
        showConfirmButton: false,
      });
    }
  });
}

const saveAndRefresh = () => {
  localStorage.setItem("dailyLog", JSON.stringify(loggedFoods));
  updateFoodLogUI();
  renderWeeklyChart();
};

function deleteLogItem(id) {
  const index = loggedFoods.findIndex(function (item) {
    return item.id === id;
  });

  if (index !== -1) {
    loggedFoods.splice(index, 1);
  }

  saveAndRefresh();
}

function updateNutritionBars(totals) {
  const config = [
    { label: "Calories", cur: totals.cal, max: dailyTargets.cal, unit: "kcal" },
    { label: "Protein", cur: totals.pro, max: dailyTargets.pro, unit: "g" },
    { label: "Carbs", cur: totals.carb, max: dailyTargets.carb, unit: "g" },
    { label: "Fat", cur: totals.fat, max: dailyTargets.fat, unit: "g" },
  ];

  const cards = document.querySelectorAll("#foodlog-today-section .rounded-xl");
  config.forEach((item) => {
    cards.forEach((card) => {
      if (card.innerText.includes(item.label)) {
        const percent = Math.min(Math.round((item.cur / item.max) * 100), 100);
        const textTarget = card.querySelector(".text-gray-500");
        if (textTarget)
          textTarget.innerText = `${Math.round(item.cur)} / ${item.max} ${item.unit}`;
        const barFill = card.querySelector(".rounded-full > div");
        if (barFill) barFill.style.width = `${percent}%`;
      }
    });
  });
}

function updateFoodLogUI() {
  const logContainer = document.getElementById("logged-items-list");
  const clearBtn = document.getElementById("clear-foodlog");

  const counter = document.querySelector("h4.text-gray-700");
  if (counter) {
    counter.innerHTML = `Logged Items (${loggedFoods.length})`;
  }

  let totals = { cal: 0, pro: 0, carb: 0, fat: 0 };

  loggedFoods.forEach((food) => {
    totals.cal += food.cal;
    totals.pro += food.protein;
    totals.carb += food.carbs;
    totals.fat += food.fat;
  });

  updateNutritionBars(totals);

  if (clearBtn) {
    clearBtn.style.display = loggedFoods.length > 0 ? "inline-block" : "none";
    clearBtn.onclick = clearAllLogs;
  }

  if (!logContainer) return;

  if (loggedFoods.length === 0) {
    logContainer.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>
                <p class="font-medium">No meals logged today</p>
            </div>`;
    return;
  }

  logContainer.innerHTML = loggedFoods
    .map(
      (food) => `
        <div class="flex items-center justify-between bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-2">
            <div class="flex items-center gap-3">
                <img src="${food.img}" class="w-10 h-10 rounded-lg object-cover">
                <div>
                    <h5 class="font-bold text-sm">${food.name}</h5>
                    <p class="text-[10px] text-gray-400 uppercase">${food.type} • ${food.time}</p>
                </div>
            </div>
            <div class="flex items-center gap-4">
                <span class="font-bold text-emerald-600 text-sm">${food.cal} kcal</span>
                <button onclick="deleteLogItem(${food.id})" class="text-gray-300 hover:text-red-500">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>
        </div>
    `,
    )
    .join("");
}

function renderWeeklyChart() {
  const chartDiv = document.getElementById("weekly-chart");
  if (!chartDiv) return;

  if (!loggedFoods || loggedFoods.length === 0) {
    chartDiv.innerHTML = `
            <div class="text-center text-gray-400">
                <i class="fa-solid fa-chart-line text-4xl mb-2"></i>
                <p>Weekly nutrition chart will appear here</p>
            </div>`;
    return;
  }

  chartDiv.innerHTML = "";

  const todayTotal = loggedFoods.reduce(
    (sum, item) => sum + (Number(item.cal) || 0),
    0,
  );
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const todayIndex = new Date().getDay();

  let weeklyValues = [1200, 1500, 1000, 1800, 2000, 1400, 1600];
  weeklyValues[todayIndex] = todayTotal;

  const data = [
    {
      x: days,
      y: weeklyValues,
      type: "scatter",
      mode: "lines+markers",
      fill: "tozeroy",
      fillcolor: "rgba(99, 102, 241, 0.1)",
      line: { shape: "spline", color: "#6366f1", width: 3 },
      marker: { size: 8, color: "#4f46e5" },
    },
  ];

  const layout = {
    height: 250,
    margin: { l: 30, r: 15, t: 10, b: 30 },
    paper_bgcolor: "rgba(0,0,0,0)",
    plot_bgcolor: "rgba(0,0,0,0)",
    xaxis: { showgrid: false },
    yaxis: { showgrid: true, gridcolor: "#f3f4f6" },
  };

  if (typeof Plotly !== "undefined") {
    Plotly.newPlot("weekly-chart", data, layout, {
      responsive: true,
      displayModeBar: false,
    });
  }
}
