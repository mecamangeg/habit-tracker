// Connects the page to the habit rules (habits.js) and saving (storage.js).
(function () {
  "use strict";

  var loaded = HabitStorage.load(window.localStorage);
  var state = loaded.state;
  var today = Habits.dateKey(new Date());

  var heading = document.getElementById("today-heading");
  var message = document.getElementById("message");
  var emptyMessage = document.getElementById("empty-message");
  var list = document.getElementById("habit-list");
  var form = document.getElementById("add-form");
  var input = document.getElementById("habit-name");

  heading.textContent = "Today, " + new Date().toLocaleDateString();
  if (!loaded.ok) message.textContent = loaded.error;

  function update(next) {
    var saved = HabitStorage.save(window.localStorage, next);
    if (!saved.ok) {
      message.textContent = saved.error;
      render();
      return false;
    }
    message.textContent = "";
    state = next;
    render();
    return true;
  }

  function render() {
    list.textContent = "";
    emptyMessage.hidden = state.habits.length > 0;
    state.habits.forEach(function (habit) {
      var li = document.createElement("li");
      li.className = "habit";

      var box = document.createElement("input");
      box.type = "checkbox";
      box.className = "tick";
      box.id = "tick-" + habit.id;
      box.checked = Habits.isTicked(state, habit.id, today);
      box.setAttribute("aria-label", "Done today: " + habit.name);
      box.addEventListener("change", function () {
        update(Habits.toggleDay(state, habit.id, today));
      });

      var text = document.createElement("label");
      text.htmlFor = box.id;
      var name = document.createElement("span");
      name.className = "habit-name";
      name.textContent = habit.name;
      var streak = document.createElement("span");
      streak.className = "habit-streak";
      var n = Habits.streak(state, habit.id, today);
      streak.textContent = "Streak: " + n + (n === 1 ? " day" : " days");
      text.appendChild(name);
      text.appendChild(streak);

      li.appendChild(box);
      li.appendChild(text);
      list.appendChild(li);
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (input.value.trim() === "") {
      message.textContent = "Type a name first.";
      input.focus();
      return;
    }
    if (update(Habits.addHabit(state, input.value))) input.value = "";
    input.focus();
  });

  render();
})();
