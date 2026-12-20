let params = new URLSearchParams(document.location.search);
let number_people = params.get("number of people");
let budget = params.get("hiyou");
let time = params.get("himana_jikan");

const LIKE_STORAGE_KEY = "likeIdeaIds";

let allIdeas = [];
let currentList = [];
let favOnly = false;

let likedIds = [];
try {
  const saved = JSON.parse(localStorage.getItem(LIKE_STORAGE_KEY) || "[]");
  if (Array.isArray(saved)) {
    likedIds = saved;
  }
} catch (e) {
  likedIds = [];
}

function renderList(list) {
  const elem = document.getElementById("para");
  elem.textContent = ""; 

  for (const element of list) {
    const newDiv = document.createElement("div");
    const h = document.createElement("h3");
    const p1 = document.createElement("p");
    newDiv.classList.add("result-card");

    h.textContent = element.name;
    newDiv.appendChild(h);

    p1.textContent = ` コスト: ${element.cost}円, 時間: ${element.time}分, 説明: ${element.description}`;
    newDiv.appendChild(p1);

    const likeBtn = document.createElement("button");
    likeBtn.type = "button";

    const syncBtn = () => {
      const isLiked = likedIds.includes(element.id);
      likeBtn.textContent = isLiked ? "♥ お気に入り済み" : "♡ お気に入り";
      likeBtn.classList.toggle("is-liked", isLiked);
    };
    syncBtn();

    likeBtn.addEventListener("click", () => {
      if (likedIds.includes(element.id)) {
        likedIds = likedIds.filter((id) => id !== element.id);
      } else {
        likedIds.push(element.id);
      }
      localStorage.setItem(LIKE_STORAGE_KEY, JSON.stringify(likedIds));
      syncBtn();

      if (favOnly) {
        renderList(allIdeas.filter((item) => likedIds.includes(item.id)));
      }
    });

    newDiv.appendChild(likeBtn);
    elem.appendChild(newDiv);
  }
}

async function getData() {
  const url = "./data/idea.json";
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`レスポンスステータス: ${response.status}`);
    }

    const result = await response.json();
    allIdeas = result; 

    const select_result = result.filter(
      (item) =>
        item.cost <= parseInt(budget) &&
        item.time <= parseInt(time) &&
        ((number_people === "one" && item.solo) ||
          (number_people === "hukusunin" && item.group))
    );

    select_result.sort((a, b) => {
      if (b.time !== a.time) {
        return b.time - a.time;
      }
      return a.cost - b.cost;
    });
    console.log(select_result);

    currentList = select_result;
    renderList(currentList);
  } catch (error) {
    console.error(error.message);
  }
}

const favBtn = document.getElementById("toggle-favorites");
if (favBtn) {
  favBtn.addEventListener("click", () => {
    favOnly = !favOnly;
    favBtn.textContent = favOnly ? "検索結果に戻る" : "お気に入りのみ表示";
    if (favOnly) {
      renderList(allIdeas.filter((item) => likedIds.includes(item.id)));
    } else {
      renderList(currentList);
    }
  });
}

getData();