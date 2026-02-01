async function loadGrid() {
  const res = await fetch('/api/squares');
  const squares = await res.json();
  const grid = document.getElementById('grid');
  const counter = document.getElementById('counter');

  let claimed = 0;
  grid.innerHTML = '';

  squares.forEach(s => {
    if (s.status === 'claimed') claimed++;

    const div = document.createElement('div');
    div.className = `square ${s.status}`;

    if (s.status === 'available') {
      div.onclick = async () => {
        const confirmPay = confirm(
          'Please donate $10 using the link provided, then enter your name to request this square.'
        );
        if (!confirmPay) return;

        const name = prompt('Enter your name (must match donation):');
        if (!name) return;

        await fetch('/api/request-claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ squareId: s.id, name })
        });

        loadGrid();
      };
    }

    if (s.status === 'pending') {
      div.title = `Pending approval: ${s.claimed_by}`;
    }

    grid.appendChild(div);
  });

  counter.innerText = `${claimed} / 400 squares claimed`;
}

loadGrid();
