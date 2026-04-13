chrome.runtime.onMessage.addListener((message) => {
  if(message.action == 'textSelected'){
    console.log('Received text: ' + message.text);
    
    document.getElementById('result').textContent = message.text;
  }
});

chrome.storage.sync.get('apiKey', ({apiKey}) => {
  if (apiKey) {
    document.getElementById('apiKey').value = apiKey;
    document.getElementById('status').textContent = '✅ Ключ введен';
    document.getElementById('status').style.color = 'green';
  }else if(!document.getElementById('apiKey').value){
    document.getElementById('status').textContent = 'Введите ключ...';
  }
});

document.getElementById('saveBtn').onclick = () => {
  const key = document.getElementById('apiKey').value.trim();

  if (!key) {
    document.getElementById('status').textContent = '❌ Введите ключ!';
    document.getElementById('status').style.color = 'red';
    return;
  }

  chrome.storage.sync.set({apiKey: key}, () => {
    document.getElementById('status').textContent = '✅ Saved';
  })
};

let currentBase64 = null;
let currentMimeType = null;

const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const preview = document.getElementById('preview');

dropZone.onclick = () => fileInput.click()


fileInput.onchange = (e) => {
  const file = e.target.files[0];
  if(file) {
    loadImage(file)
  }
}

dropZone.ondragover = (e) => {
  e.preventDefault();
  dropZone.classList.add('dragover');
}

dropZone.ondragleave = () => {
  dropZone.classList.remove('dragover');
}

dropZone.ondrop = (e) => {
  e.preventDefault();
  dropZone.classList.remove('dragover');
  const file =  e.dataTransfer.files[0];
  if(file && file.type.startsWith('image/')){
    loadImage(file);
  }
};

function loadImage(file) {
  currentMimeType = file.type;
  const reader = new FileReader();
  reader.onload = (e) => {
    const result = e.target.result;
    currentBase64 = result.split(',')[1];
    dropZone.classList.add('has-image');
  };
  reader.readAsDataURL(file);
}

//Analyze

document.getElementById('analyzeBtn').onclick = () => {
  if(!currentBase64){
    alert('Download the photo!');
    return;
  }


  const question = document.getElementById('questionInput').value.trim() || 'Describe deeply what is on this picture?';

  const btn = document.getElementById('analyzeBtn');
  const resultEl = document.getElementById('imageResult');

  btn.disabled = true;
  btn.textContent = '⏳';
  resultEl.textContent = 'Analyzing';
  resultEl.classList.add('visible');

  chrome.runtime.sendMessage(
    {action: 'analyzeImage', base64: currentBase64, mimeType: currentMimeType, question},
    (response) => {
      btn.disabled = false;
      btn.textContent = '🔍';
      resultEl.textContent = response.result;
    }
  );
};


document.getElementById('questionInput').onkeydown = (e) => {
  if(e.key === 'Enter') {
    document.getElementById('analyzeBtn').click();
  }
}
