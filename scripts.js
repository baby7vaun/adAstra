
// Simple particle background is optional - left out for brevity
document.addEventListener('DOMContentLoaded', ()=>{
  // Sample media IDs - replace with dynamic API fetches when you add keys
  const ytSamples = ['dQw4w9WgXcQ','3JZ_D3ELwOQ']; // sample YouTube video IDs
  const scSamples = ['https://soundcloud.com/forss/flickermood']; // sample SoundCloud URLs (oEmbed supported)
  const twitchSamples = ['https://player.twitch.tv/?channel=monstercat&parent=localhost']; // example embed string (replace parent param on deploy)

  const ytGrid = document.getElementById('youtube-grid');
  const scGrid = document.getElementById('soundcloud-grid');
  const streamsGrid = document.getElementById('streams-grid');

  if(ytGrid){
    ytSamples.forEach(id=>{
      const div = document.createElement('div');
      div.className='media-card';
      div.innerHTML = `<iframe width="100%" height="200" src="https://www.youtube.com/embed/${id}" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
      ytGrid.appendChild(div);
    });
  }

  if(scGrid){
    scSamples.forEach(url=>{
      const div = document.createElement('div');
      div.className='media-card';
      div.innerHTML = `<iframe width="100%" height="166" scrolling="no" frameborder="no" allow="autoplay" src="https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}"></iframe>`;
      scGrid.appendChild(div);
    });
  }

  if(streamsGrid){
    twitchSamples.forEach(embedUrl=>{
      const div = document.createElement('div');
      div.className='media-card';
      div.innerHTML = `<iframe src="${embedUrl}" frameborder="0" allowfullscreen="true" scrolling="no" height="300" width="100%"></iframe>`;
      streamsGrid.appendChild(div);
    });
  }

  // Invite button placeholder behavior
  const inviteBtn = document.getElementById('invite-astracore');
  if(inviteBtn){
    inviteBtn.addEventListener('click',(e)=>{
      e.preventDefault();
      // replace with your bot oauth invite link
      window.open('https://discord.com/oauth2/authorize?client_id=CLIENT_ID&scope=bot%20applications.commands&permissions=8','_blank');
    });
  }

  const controllerApp = document.querySelector('[data-controller-app]');
  if(controllerApp){
    initControllerLab();
  }
});

function initControllerLab(){
  const shell = document.getElementById('controller-shell');
  const controllerType = document.getElementById('controller-type');
  const controllerColor = document.getElementById('controller-color');
  const buttonColor = document.getElementById('button-color');
  const buttonActiveColor = document.getElementById('button-active-color');
  const faceColors = {
    north: document.getElementById('face-north'),
    east: document.getElementById('face-east'),
    south: document.getElementById('face-south'),
    west: document.getElementById('face-west')
  };
  const leftStick = document.getElementById('left-stick');
  const rightStick = document.getElementById('right-stick');
  const triggerLeft = document.getElementById('trigger-left');
  const triggerRight = document.getElementById('trigger-right');
  const touchpadArea = document.getElementById('touchpad-area');
  const touchDot = document.getElementById('touch-dot');
  const readouts = {
    left: document.getElementById('left-stick-readout'),
    right: document.getElementById('right-stick-readout'),
    triggers: document.getElementById('trigger-readout'),
    touch: document.getElementById('touchpad-readout'),
    input: document.getElementById('input-readout')
  };

  const keyboardState = {
    axes: { lx: 0, ly: 0, rx: 0, ry: 0 },
    triggers: { left: 0, right: 0 },
    buttons: {}
  };

  const buttonNodes = Array.from(document.querySelectorAll('[data-button]'));
  const faceButtonNodes = Array.from(document.querySelectorAll('.face-button'));

  const updateTheme = () => {
    shell.style.setProperty('--controller-color', controllerColor.value);
    shell.style.setProperty('--button-base', buttonColor.value);
    shell.style.setProperty('--button-active', buttonActiveColor.value);
    Object.entries(faceColors).forEach(([key, input])=>{
      shell.style.setProperty(`--face-${key}`, input.value);
    });
  };

  const updateControllerType = () => {
    const isPlayStation = controllerType.value === 'playstation';
    const faceLabels = isPlayStation ? ['△','○','×','□'] : ['Y','B','A','X'];
    const order = ['north','east','south','west'];
    faceButtonNodes.forEach((node, index)=>{
      node.textContent = faceLabels[index];
      node.dataset.face = order[index];
    });
    touchpadArea.classList.toggle('hidden', !isPlayStation);
    touchDot.style.opacity = isPlayStation ? '0' : '0';
  };

  const keyMap = {
    KeyW: { axis: 'ly', value: -1 },
    KeyS: { axis: 'ly', value: 1 },
    KeyA: { axis: 'lx', value: -1 },
    KeyD: { axis: 'lx', value: 1 },
    ArrowUp: { axis: 'ry', value: -1 },
    ArrowDown: { axis: 'ry', value: 1 },
    ArrowLeft: { axis: 'rx', value: -1 },
    ArrowRight: { axis: 'rx', value: 1 },
    KeyQ: { trigger: 'left', value: 1 },
    KeyE: { trigger: 'right', value: 1 },
    KeyZ: { button: 'bumper-left' },
    KeyC: { button: 'bumper-right' },
    KeyJ: { button: 'face-south' },
    KeyK: { button: 'face-east' },
    KeyU: { button: 'face-west' },
    KeyI: { button: 'face-north' },
    KeyT: { button: 'dpad-up' },
    KeyF: { button: 'dpad-left' },
    KeyG: { button: 'dpad-down' },
    KeyH: { button: 'dpad-right' },
    Enter: { button: 'start' },
    ShiftLeft: { button: 'select' }
  };

  const handleKey = (event, isDown) => {
    const mapping = keyMap[event.code];
    if(!mapping){return;}
    if(mapping.axis){
      keyboardState.axes[mapping.axis] = isDown ? mapping.value : 0;
    }
    if(mapping.trigger){
      keyboardState.triggers[mapping.trigger] = isDown ? mapping.value : 0;
    }
    if(mapping.button){
      keyboardState.buttons[mapping.button] = isDown;
    }
  };

  document.addEventListener('keydown', (event)=>handleKey(event, true));
  document.addEventListener('keyup', (event)=>handleKey(event, false));

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const readGamepad = () => {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = Array.from(pads).find(Boolean);
    if(!pad){return null;}
    return {
      axes: {
        lx: pad.axes[0] || 0,
        ly: pad.axes[1] || 0,
        rx: pad.axes[2] || 0,
        ry: pad.axes[3] || 0
      },
      triggers: {
        left: pad.buttons[6]?.value || 0,
        right: pad.buttons[7]?.value || 0
      },
      buttons: {
        'face-south': pad.buttons[0]?.pressed,
        'face-east': pad.buttons[1]?.pressed,
        'face-west': pad.buttons[2]?.pressed,
        'face-north': pad.buttons[3]?.pressed,
        'bumper-left': pad.buttons[4]?.pressed,
        'bumper-right': pad.buttons[5]?.pressed,
        'select': pad.buttons[8]?.pressed,
        'start': pad.buttons[9]?.pressed,
        'dpad-up': pad.buttons[12]?.pressed,
        'dpad-down': pad.buttons[13]?.pressed,
        'dpad-left': pad.buttons[14]?.pressed,
        'dpad-right': pad.buttons[15]?.pressed
      }
    };
  };

  const applyState = (state, inputLabel) => {
    const lx = clamp(state.axes.lx, -1, 1);
    const ly = clamp(state.axes.ly, -1, 1);
    const rx = clamp(state.axes.rx, -1, 1);
    const ry = clamp(state.axes.ry, -1, 1);

    leftStick.style.transform = `translate(${lx * 18}px, ${ly * 18}px)`;
    rightStick.style.transform = `translate(${rx * 18}px, ${ry * 18}px)`;

    triggerLeft.style.width = `${clamp(state.triggers.left, 0, 1) * 100}%`;
    triggerRight.style.width = `${clamp(state.triggers.right, 0, 1) * 100}%`;

    buttonNodes.forEach((node)=>{
      const isActive = Boolean(state.buttons[node.dataset.button]);
      node.classList.toggle('active', isActive);
    });

    readouts.left.textContent = `${lx.toFixed(2)}, ${ly.toFixed(2)}`;
    readouts.right.textContent = `${rx.toFixed(2)}, ${ry.toFixed(2)}`;
    readouts.triggers.textContent = `${state.triggers.left.toFixed(2)} / ${state.triggers.right.toFixed(2)}`;
    readouts.input.textContent = inputLabel;
  };

  const renderLoop = () => {
    const gamepadState = readGamepad();
    if(gamepadState){
      applyState(gamepadState, 'Gamepad');
    }else{
      applyState(keyboardState, 'Keyboard');
    }
    requestAnimationFrame(renderLoop);
  };

  touchpadArea.addEventListener('pointermove', (event)=>{
    const rect = touchpadArea.getBoundingClientRect();
    const x = clamp(event.clientX - rect.left, 0, rect.width);
    const y = clamp(event.clientY - rect.top, 0, rect.height);
    const percentX = Math.round((x / rect.width) * 100);
    const percentY = Math.round((y / rect.height) * 100);
    touchDot.style.opacity = '1';
    touchDot.style.left = `${percentX}%`;
    touchDot.style.top = `${percentY}%`;
    readouts.touch.textContent = `${percentX}%, ${percentY}%`;
  });

  touchpadArea.addEventListener('pointerleave', ()=>{
    touchDot.style.opacity = '0';
  });

  controllerType.addEventListener('change', updateControllerType);
  [controllerColor, buttonColor, buttonActiveColor, ...Object.values(faceColors)].forEach((input)=>{
    input.addEventListener('input', updateTheme);
  });

  updateTheme();
  updateControllerType();
  renderLoop();
}
