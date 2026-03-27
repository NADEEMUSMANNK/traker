document.addEventListener('DOMContentLoaded', () => {
    // State management
    const state = {
        data: JSON.parse(localStorage.getItem('messTrackerData')) || {},
        currentDate: new Date(),
        selectedDate: new Date(),
        selectedMonth: new Date().getMonth(),
        selectedYear: new Date().getFullYear()
    };

    // DOM Elements
    const dateDisplay = document.getElementById('dateDisplay');
    const sectionTitle = document.getElementById('sectionTitle');
    const todayToggles = document.querySelectorAll('.meal-btn');
    const monthSelector = document.getElementById('monthSelector');
    const countBreakfast = document.getElementById('count-breakfast');
    const countLunch = document.getElementById('count-lunch');
    const countDinner = document.getElementById('count-dinner');
    const totalCost = document.getElementById('total-cost');
    const calendarGrid = document.getElementById('calendarGrid');

    // Utility: Format Date string (YYYY-MM-DD)
    const formatDate = (date) => {
        const d = new Date(date);
        let month = '' + (d.getMonth() + 1);
        let day = '' + d.getDate();
        const year = d.getFullYear();

        if (month.length < 2) month = '0' + month;
        if (day.length < 2) day = '0' + day;

        return [year, month, day].join('-');
    };

    const isToday = (date) => {
        const today = new Date();
        return date.getDate() === today.getDate() &&
               date.getMonth() === today.getMonth() &&
               date.getFullYear() === today.getFullYear();
    };

    const getSelectedDateString = () => formatDate(state.selectedDate);

    // Initialize App
    const init = () => {
        updateDateDisplay();
        populateMonthSelector();
        renderTodayToggles();
        renderCalendar();
        updateStats();

        // Event Listeners
        todayToggles.forEach(btn => {
            btn.addEventListener('click', () => toggleMeal(btn.dataset.meal));
        });

        monthSelector.addEventListener('change', (e) => {
            const [year, month] = e.target.value.split('-');
            state.selectedYear = parseInt(year);
            state.selectedMonth = parseInt(month);
            renderCalendar();
            updateStats();
        });
    };

    // Update Header Date
    const updateDateDisplay = () => {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateDisplay.textContent = state.selectedDate.toLocaleDateString('en-US', options);
        if(isToday(state.selectedDate)) {
             sectionTitle.textContent = "Today's Meals";    
        } else {
             sectionTitle.textContent = `Meals for ${state.selectedDate.toLocaleDateString('en-US', {month: 'short', day: 'numeric'})}`;    
        }
    };

    // Setup Month Selector
    const populateMonthSelector = () => {
        const monthNames = ["January", "February", "March", "April", "May", "June",
                            "July", "August", "September", "October", "November", "December"];
        
        for (let i = 0; i < 24; i++) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const m = d.getMonth();
            const y = d.getFullYear();
            
            const option = document.createElement('option');
            option.value = `${y}-${m}`;
            option.textContent = `${monthNames[m]} ${y}`;
            if (i === 0) option.selected = true;
            monthSelector.appendChild(option);
        }
    };

    // Render selected day's active toggles
    const renderTodayToggles = () => {
        const selectedStr = getSelectedDateString();
        const dayData = state.data[selectedStr] || { breakfast: false, lunch: false, dinner: false };

        todayToggles.forEach(btn => {
            const mealType = btn.dataset.meal;
            if (dayData[mealType]) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    };

    // Toggle a meal
    const toggleMeal = (mealType) => {
        const selectedStr = getSelectedDateString();
        if (!state.data[selectedStr]) {
            state.data[selectedStr] = { breakfast: false, lunch: false, dinner: false };
        }
        
        state.data[selectedStr][mealType] = !state.data[selectedStr][mealType];
        
        // Save to local storage
        localStorage.setItem('messTrackerData', JSON.stringify(state.data));

        // Create animation effect
        const btn = document.querySelector(`.meal-btn[data-meal="${mealType}"]`);
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => btn.style.transform = '', 150);

        renderTodayToggles();
        
        // Update stats & calendar if modifying current viewing month
        if (state.selectedMonth === state.selectedDate.getMonth() && state.selectedYear === state.selectedDate.getFullYear()) {
            updateStats();
            renderCalendar();
        }
    };

    // Update Stats for selected month
    const updateStats = () => {
        let b = 0, l = 0, d = 0;
        
        Object.keys(state.data).forEach(dateStr => {
            const dateObj = new Date(dateStr);
            if (dateObj.getMonth() === state.selectedMonth && dateObj.getFullYear() === state.selectedYear) {
                const dayData = state.data[dateStr];
                if (dayData.breakfast) b++;
                if (dayData.lunch) l++;
                if (dayData.dinner) d++;
            }
        });

        const calculatedCost = (b * 30) + (l * 40) + (d * 30);

        animateValue(countBreakfast, parseInt(countBreakfast.textContent) || 0, b, 500);
        animateValue(countLunch, parseInt(countLunch.textContent) || 0, l, 500);
        animateValue(countDinner, parseInt(countDinner.textContent) || 0, d, 500);
        animateValue(totalCost, parseInt(totalCost.textContent) || 0, calculatedCost, 500);
    };

    const animateValue = (obj, start, end, duration) => {
        if (start === end) return;
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                obj.innerHTML = end; 
            }
        };
        window.requestAnimationFrame(step);
    };

    // Render Calendar for selected month
    const renderCalendar = () => {
        calendarGrid.innerHTML = '';
        
        const daysInMonth = new Date(state.selectedYear, state.selectedMonth + 1, 0).getDate();
        const firstDayIndex = new Date(state.selectedYear, state.selectedMonth, 1).getDay();
        
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        
        days.forEach(day => {
            const div = document.createElement('div');
            div.className = 'cal-header';
            div.textContent = day;
            calendarGrid.appendChild(div);
        });

        for (let i = 0; i < firstDayIndex; i++) {
            const div = document.createElement('div');
            div.className = 'cal-day empty';
            calendarGrid.appendChild(div);
        }

        const todayStr = formatDate(new Date());
        const selectedStr = getSelectedDateString();

        for (let i = 1; i <= daysInMonth; i++) {
            const currentDateInLoop = new Date(state.selectedYear, state.selectedMonth, i);
            const dateStr = formatDate(currentDateInLoop);
            const dayData = state.data[dateStr] || { breakfast: false, lunch: false, dinner: false };

            const div = document.createElement('div');
            div.className = 'cal-day';
            
            if (dateStr === selectedStr) {
                div.classList.add('selected');
            } else if (dateStr === todayStr) {
                div.classList.add('today');
            }

            const numSpan = document.createElement('div');
            numSpan.className = 'day-number';
            numSpan.textContent = i;
            
            const dotsDiv = document.createElement('div');
            dotsDiv.className = 'meal-dots';
            
            const bDot = document.createElement('div');
            bDot.className = `dot ${dayData.breakfast ? 'has-b' : ''}`;
            
            const lDot = document.createElement('div');
            lDot.className = `dot ${dayData.lunch ? 'has-l' : ''}`;
            
            const dDot = document.createElement('div');
            dDot.className = `dot ${dayData.dinner ? 'has-d' : ''}`;

            dotsDiv.appendChild(bDot);
            dotsDiv.appendChild(lDot);
            dotsDiv.appendChild(dDot);

            div.appendChild(numSpan);
            div.appendChild(dotsDiv);
            
            div.addEventListener('click', () => {
                state.selectedDate = currentDateInLoop;
                updateDateDisplay();
                renderTodayToggles();
                renderCalendar();
                // Smooth scroll to top when changing selected date
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });

            calendarGrid.appendChild(div);
        }
    };

    init();
});
