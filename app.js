const people = [
    { id: 1, name: "Марк Аврелий", image: "mark_avr.png" },
    { id: 2, name: "Сенека", image: "seneka.jpg" },
    { id: 3, name: "Демокрит", image: "demokrit.png" },
    { id: 4, name: "Альберт Эйнштейн", image: "albert.png" },
    { id: 5, name: "Карл Густав Юнг", image: "karl.png" },
    { id: 6, name: "Лао-Цзы", image: "lao.png" },
    { id: 7, name: "Фридрих Ницше", image: "fridrih.png" },
    { id: 8, name: "Эпиктет", image: "epiktet.png" },
    { id: 9, name: "Бенедикт Спиноза", image: "spinoza.png" },
    { id: 10, name: "Диоген", image: "diogen.png" },
    { id: 11, name: "Пифагор", image: "pifagor.png" },
    { id: 12, name: "Никколо Макиавелли", image: "makiavelli.png" }
];

const telegram = window.Telegram?.WebApp;
const params = new URLSearchParams(location.search);
const inMiniApp = params.has("catalog") && telegram?.platform !== "unknown" &&
    typeof telegram?.sendData === "function";
const container = document.getElementById("people");
const addButton = document.getElementById("add-author");
const editor = document.getElementById("editor");
const editorForm = document.getElementById("editor-form");
const title = document.getElementById("editor-title");
const fields = document.getElementById("editor-fields");
const editorStatus = document.getElementById("editor-status");
const submit = document.getElementById("submit-editor");
let buildAction;

function showCatalogStatus(text) {
    const message = document.createElement("p");
    message.setAttribute("role", "status");
    message.textContent = text;
    container.before(message);
}

function catalog() {
    if (!params.has("catalog")) return people;
    try {
        const entries = JSON.parse(params.get("catalog"));
        return entries
            .filter(entry => Array.isArray(entry) && Number.isSafeInteger(entry[0]) &&
                typeof entry[1] === "string")
            .map(([id, name, image]) => ({ id, name, image: typeof image === "string" ? image : "" }));
    } catch {
        showCatalogStatus("Не удалось открыть список. Снова откройте /app в Telegram.");
        return null;
    }
}

function sendAction(action) {
    const data = JSON.stringify(action);
    if (new TextEncoder().encode(data).length > 4096) {
        editorStatus.textContent = "Текст слишком длинный для отправки. Сократите его.";
        editorStatus.hidden = false;
        return;
    }
    telegram.sendData(data);
}

function button(label, onClick, className = "btn") {
    const element = document.createElement("button");
    element.type = "button";
    element.className = className;
    element.textContent = label;
    element.addEventListener("click", onClick);
    return element;
}

function renderCard(person) {
    const card = document.createElement("article");
    card.className = "card";

    const portrait = document.createElement("div");
    portrait.className = "portrait";
    portrait.setAttribute("aria-hidden", "true");
    portrait.textContent = person.name.split(/\s+/).slice(0, 2).map(word => word[0]).join("");
    const path = person.image?.replace(/^images\//, "");
    if (path && /^[\w.-]+\.(jpg|jpeg|png|webp)$/i.test(path)) {
        const image = document.createElement("img");
        image.src = "images/" + encodeURIComponent(path);
        image.alt = "";
        image.loading = "lazy";
        image.addEventListener("error", () => image.remove());
        portrait.append(image);
    }

    const heading = document.createElement("h2");
    heading.textContent = person.name;
    card.append(portrait, heading);
    if (inMiniApp) {
        card.append(
            button("Подробнее", () => sendAction({ action: "view", id: person.id })),
            button("Изменить", () => editAuthor(person), "btn secondary"),
        );
    }
    container.append(card);
}

function field(label, name, type = "input") {
    const wrapper = document.createElement("label");
    wrapper.textContent = label;
    const control = document.createElement(type);
    control.name = name;
    control.required = true;
    if (name === "name") control.maxLength = 100;
    wrapper.append(control);
    return wrapper;
}

function openEditor(heading, action, label = "Сохранить") {
    title.textContent = heading;
    fields.replaceChildren();
    editorStatus.hidden = true;
    submit.textContent = label;
    submit.classList.remove("danger");
    buildAction = action;
    if (!editor.open) editor.showModal();
}

function createAuthor() {
    openEditor("Добавить автора", data => ({ action: "create", ...Object.fromEntries(data) }), "Добавить");
    fields.append(field("Имя", "name"), field("Биография", "bio", "textarea"), field("Факт", "fact", "textarea"));
    fields.querySelector("input").focus();
}

function editAuthor(person) {
    const labels = {
        name: "Изменить имя",
        bio: "Изменить биографию",
        fact: "Добавить факт",
        photo: "Заменить фото в чате",
        delete: "Удалить автора",
    };
    openEditor(person.name, () => null);
    submit.hidden = true;
    for (const [key, label] of Object.entries(labels)) {
        const option = button(label, () => {
            if (key === "delete") {
                openEditor("Удалить автора?", () => ({ action: "delete", id: person.id }), "Удалить");
                const warning = document.createElement("p");
                warning.textContent = "Будут удалены запись об авторе и все его факты.";
                fields.append(warning);
                submit.classList.add("danger");
            } else if (key === "photo") {
                sendAction({ action: "photo", id: person.id });
                return;
            } else {
                openEditor(label, data => ({
                    action: "edit", id: person.id, field: key, value: data.get("value"),
                }));
                fields.append(field(key === "fact" ? "Факт" : "Новое значение", "value", key === "name" ? "input" : "textarea"));
                const input = fields.querySelector("[name=value]");
                if (key === "name") {
                    input.maxLength = 100;
                    input.value = person.name;
                }
                input.focus();
            }
            submit.hidden = false;
        }, key === "delete" ? "btn danger" : "btn secondary");
        fields.append(option);
    }
    fields.querySelector("button").focus();
}

document.getElementById("close-editor").addEventListener("click", () => editor.close());
editorForm.addEventListener("submit", event => {
    event.preventDefault();
    const action = buildAction(new FormData(editorForm));
    if (action) sendAction(action);
});
addButton.addEventListener("click", () => {
    submit.hidden = false;
    createAuthor();
});

if (inMiniApp) {
    telegram.ready();
    telegram.expand();
    addButton.hidden = false;
}
const authors = catalog();
authors?.forEach(renderCard);
if (inMiniApp && authors?.length === 0) {
    showCatalogStatus("Список авторов пока пуст.");
}
