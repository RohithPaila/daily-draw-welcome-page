// script.js

let isAdult = null;

function confirmAge(over18) {
  isAdult = over18;
  alert(over18 ? "You confirmed you're 18+" : "You must be 18+ to continue.");
}

function submitForm() {
  const city = document.getElementById("cityInput").value.trim();
  const country = document.getElementById("countrySelect").value;

  if (isAdult === null) {
    alert("Please confirm your age.");
    return;
  }

  if (!city) {
    alert("Please enter your city.");
    return;
  }

  localStorage.setItem("userAgeConfirmed", isAdult);
  localStorage.setItem("userCity", city);
  localStorage.setItem("userCountry", country);

  alert(`Welcome! Your location is set to ${city}, ${country}.`);
}

/* Interactive pastel particles */
const canvas = document.getElementById("bgCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particles = [];
const colors = ["#ff7eb9", "#fcb69f", "#a1c4fd", "#c2e9fb", "#fceabb"];

for (let i = 0; i < 100; i++) {
  particles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 3 + 1,
    dx: (Math.random() - 0.5) * 1.2,
    dy: (Math.random() - 0.5) * 1.2,
    color: colors[Math.floor(Math.random() * colors.length)]
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 20;
    ctx.fill();

    p.x += p.dx;
    p.y += p.dy;

    if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
  });

  requestAnimationFrame(draw);
}
draw();



