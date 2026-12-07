
const tg = window.Telegram.WebApp;

tg.ready();
tg.expand();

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

const container = document.getElementById("people");
let selected = null;

people.forEach(person => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
        <img src="images/${person.image}" alt="${person.name}">
        <button class="btn">${person.name}</button>
    `;

    card.querySelector(".btn").addEventListener("click", () => {
        document.querySelectorAll(".card").forEach(card => {
            card.classList.remove("selected");
        });

        selected = person.id;
        card.classList.add("selected");

        tg.MainButton.setText(`Подробнее: ${person.name}`);
        tg.MainButton.show();
    });

    container.appendChild(card);
});

tg.MainButton.onClick(() => {
    if (selected !== null) {
        tg.sendData(String(selected));
    }
});
