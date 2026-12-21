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
  const photoIds = new Set([1, 2, 11, 12, 14, 18, 24, 25, 27, 28, 30]);
  elem.textContent = "";
  document.querySelector(".results-empty").textContent = favOnly
    ? "お気に入りに登録したおすすめはありません。"
    : "条件に合うおすすめはありません。";

  for (const element of list) {
    const newDiv = document.createElement("div");
    const h = document.createElement("h3");
    newDiv.classList.add("result-card");

    const media = document.createElement("div");
    media.className = "result-card__media";
    const image = document.createElement("img");
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => media.remove(), { once: true });
    image.src = `./images/${element.id}.webp`;
    media.appendChild(image);

    if (!photoIds.has(element.id)) {
      const caption = document.createElement("span");
      caption.className = "result-card__image-label";
      caption.textContent = "イメージ画像";
      media.appendChild(caption);
    }

    newDiv.appendChild(media);
    h.textContent = element.name;
    newDiv.appendChild(h);

    const details = document.createElement("dl");
    details.className = "result-card__details";
    for (const [label, value] of [
      ["費用", `${element.cost.toLocaleString("ja-JP")}円`],
      ["所要時間", `${element.time}分`],
    ]) {
      const detail = document.createElement("div");
      const term = document.createElement("dt");
      term.textContent = label;
      const definition = document.createElement("dd");
      definition.textContent = value;
      detail.append(term, definition);
      details.appendChild(detail);
    }

    const description = document.createElement("p");
    description.className = "result-card__description";
    const descriptionLabel = document.createElement("strong");
    descriptionLabel.textContent = "説明";
    description.append(descriptionLabel, element.description);
    newDiv.append(details, description);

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

async function fetchIdeas() {
  const response = await fetch("./data/idea.json");
  if (!response.ok) {
    throw new Error(`レスポンスステータス: ${response.status}`);
  }
  return response.json();
}

async function getData() {
  try {
    const result = location.protocol === "file:" ? LOCAL_IDEAS : await fetchIdeas();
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
    document.querySelector(".results-empty").textContent =
      "おすすめを読み込めませんでした。ページを再読み込みしてください。";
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
