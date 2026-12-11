const menuCards = [...document.querySelectorAll(".menu-card")];
const categoryButtons = [...document.querySelectorAll("[data-category]")].filter((button) => button.matches("button"));
const vegToggle = document.getElementById("veg-toggle");
const emptyMenu = document.getElementById("empty-menu");
let activeCategory = "all";
let vegOnly = false;

function filterMenu() {
  let visibleCount = 0;
  menuCards.forEach((card) => {
    const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
    const matchesDiet = !vegOnly || card.dataset.vegetarian === "true";
    const shouldShow = matchesCategory && matchesDiet;

    if (shouldShow) {
      card.hidden = false;
      card.classList.remove("filter-enter");
      void card.offsetWidth;
      card.classList.add("filter-enter");
      visibleCount += 1;
    } else {
      card.hidden = true;
      card.classList.remove("filter-enter");
    }
  });
  emptyMenu.hidden = visibleCount > 0;
}

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    categoryButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });
    filterMenu();
  });
});

vegToggle.addEventListener("click", () => {
  vegOnly = !vegOnly;
  vegToggle.setAttribute("aria-pressed", String(vegOnly));
  filterMenu();
});

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-revealed"));
}

const dishDetails = {
  corn: { title: "Charred miso corn", description: "Sweet corn ribs blistered over oak embers, brushed with 48-hour white miso butter, fresh lime, and togarashi. Smoky, tangy, and unapologetically messy.", diet: "VEGAN", price: "₹420" },
  gyoza: { title: "Lace-skirt chili gyoza", description: "Pan-seared shiitake dumplings, a delicate crispy skirt, and our house-fermented chili crisp. The table favourite for a reason.", diet: "VEGAN", price: "₹540" },
  ramen: { title: "Smoked chili ramen", description: "An 18-hour roasted broth with torch-charred chashu, a jammy ajitama egg, and a deep, smoky red tare.", diet: "CONTAINS MEAT", price: "₹780" },
  cauliflower: { title: "Robata cauliflower steak", description: "Whole cauliflower roasted over binchotan coals, lacquered in black garlic miso, and finished with crushed hazelnuts.", diet: "VEGAN · GLUTEN-FREE", price: "₹650" },
  matcha: { title: "Burnt matcha Basque", description: "Ceremonial Uji matcha cheesecake with a torched top and warm salted white-miso caramel. Best shared; no judgment if you don't.", diet: "VEGETARIAN", price: "₹480" },
  yuzu: { title: "Yuzu & chili highball", description: "Bright yuzu soda, smoked sansho pepper, and charred citrus peel. A zero-proof favourite, with a spirit add-on available.", diet: "MOCKTAIL", price: "₹390" }
};

const dishDialog = document.getElementById("dish-dialog");
document.querySelectorAll(".quick-view").forEach((button) => {
  button.addEventListener("click", () => {
    const dish = dishDetails[button.dataset.dish];
    if (!dish) return;
    document.getElementById("dialog-title").textContent = dish.title;
    document.getElementById("dialog-description").textContent = dish.description;
    document.getElementById("dialog-diet").textContent = dish.diet;
    document.getElementById("dialog-price").textContent = dish.price;
    dishDialog.showModal();
  });
});

document.querySelector(".dialog-close").addEventListener("click", () => dishDialog.close());
dishDialog.addEventListener("click", (event) => {
  if (event.target === dishDialog) dishDialog.close();
});
document.getElementById("dialog-book").addEventListener("click", () => dishDialog.close());

const reservationForm = document.getElementById("reservation-form");
const dateInput = reservationForm.elements.date;
const timeButtons = [...document.querySelectorAll(".time-chip")];
const selectedTimeLabel = document.getElementById("selected-time-label");
const timeError = document.getElementById("time-error");
const contactInput = reservationForm.elements.contact;
const contactError = document.getElementById("contact-error");
const confirmation = document.getElementById("booking-confirmation");
let selectedTime = "8:30 PM";

function localDateString(date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function setMinimumDate() {
  const today = localDateString(new Date());
  dateInput.min = today;
  if (!dateInput.value || dateInput.value < today) dateInput.value = today;
}

setMinimumDate();
timeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedTime = button.dataset.time;
    selectedTimeLabel.textContent = selectedTime;
    timeError.textContent = "";
    timeButtons.forEach((item) => {
      const isSelected = item === button;
      item.classList.toggle("is-selected", isSelected);
      item.setAttribute("aria-pressed", String(isSelected));
    });
  });
});

function isValidContact(value) {
  const contact = value.trim();
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const phoneDigits = contact.replace(/\D/g, "");
  const phone = phoneDigits.length >= 7 && phoneDigits.length <= 15 && /^[+\d\s().-]+$/.test(contact);
  return email || phone;
}

contactInput.addEventListener("input", () => {
  contactError.textContent = "";
  contactInput.removeAttribute("aria-invalid");
});

reservationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  contactError.textContent = "";
  timeError.textContent = "";
  contactInput.removeAttribute("aria-invalid");

  if (!reservationForm.reportValidity()) return;
  if (!isValidContact(contactInput.value)) {
    contactError.textContent = "Add a valid email address or phone number.";
    contactInput.setAttribute("aria-invalid", "true");
    contactInput.focus();
    return;
  }
  if (!selectedTime) {
    timeError.textContent = "Choose a time for your table.";
    timeButtons[0].focus();
    return;
  }

  const formData = new FormData(reservationForm);
  const bookingId = `EM-${String(Date.now()).slice(-6)}`;
  const bookingDate = new Date(`${formData.get("date")}T12:00:00`);
  const formattedDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(bookingDate);
  const guestCount = Number(formData.get("partySize"));

  document.getElementById("pass-name").textContent = `Booked for ${formData.get("fullName").trim()}. We can't wait to see you.`;
  document.getElementById("pass-id").textContent = bookingId;
  document.getElementById("pass-guests").textContent = `${guestCount} ${guestCount === 1 ? "guest" : "guests"}`;
  document.getElementById("pass-when").textContent = `${formattedDate} · ${selectedTime}`;
  reservationForm.hidden = true;
  confirmation.hidden = false;
  document.getElementById("pass-title").focus({ preventScroll: true });
  confirmation.scrollIntoView({ behavior: "smooth", block: "center" });
});

document.getElementById("book-another").addEventListener("click", () => {
  reservationForm.reset();
  setMinimumDate();
  selectedTime = "8:30 PM";
  selectedTimeLabel.textContent = selectedTime;
  timeError.textContent = "";
  contactError.textContent = "";
  contactInput.removeAttribute("aria-invalid");
  timeButtons.forEach((button) => {
    const isSelected = button.dataset.time === selectedTime;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
  confirmation.hidden = true;
  reservationForm.hidden = false;
  reservationForm.elements.fullName.focus();
});
