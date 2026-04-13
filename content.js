console.log("Content script is still working...");

document.onmouseup = async (e) => {
    if(e.target.id == 'ai-btn' || e.target.id == 'translate-btn') return;

    const selectedText = window.getSelection().toString().trim();
    if(selectedText){
        console.log(selectedText);

        chrome.runtime.sendMessage({
            action: 'textSelected',
            text: selectedText
        })
    }
    if(selectedText.length > 5){
        AskAI(selectedText);
        Translate(selectedText);
    }else{
        document.getElementById('ai-btn')?.remove();
        document.getElementById('translate-btn')?.remove();
        document.getElementById('responseArea')?.remove();
    }
}

function AskAI(text) {

    document.getElementById('ai-btn')?.remove();

    const btn = document.createElement('button');
    btn.id = 'ai-btn';
    btn.textContent = '✨ ask AI';
    btn.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 8px 14px;
    background: black;
    color: white;
    border: none;
    border-radius: 20px;
    cursor: pointer;
    font-size: 13px;
    z-index: 999999;
  `;

    btn.onclick = () => {
        btn.textContent = '⏳ Thinking...';
        btn.disabled = true;

        console.log('Отправляю askGemini с текстом:' + text);

        chrome.runtime.sendMessage(
            {action: 'askGemini', text},
            (response) => {
                if(chrome.runtime.lastError){
                    console.log('Error', chrome.runtime.lastError.message);
                    alert('error of connection press F5');
                    btn.remove();
                    return;
                }
                responseArea(response.result);
                btn.remove();
            }
        )
    }

    document.body.appendChild(btn);
};

function Translate(text){
    document.getElementById('translate-btn')?.remove();

    const btnTranslate = document.createElement('button');

    btnTranslate.id = 'translate-btn';
    btnTranslate.textContent = '✨ Translate to kazakh';
    btnTranslate.style.cssText = `
    position: fixed;
    top: 60px;
    right: 20px;
    padding: 8px 14px;
    background: black;
    color: white;
    border: none;
    border-radius: 20px;
    cursor: pointer;
    font-size: 13px;
    z-index: 999999;
  `;


    btnTranslate.onclick = () => {
        btnTranslate.textContent = '⏳ Thinking...';
        btnTranslate.disabled = true;
        console.log('Отправляю askGemini с текстом:' + text);

        chrome.runtime.sendMessage(
            {action: 'askGeminiToTranslate', text},
            (response) => {
                if(chrome.runtime.lastError){
                    console.log('Error', chrome.runtime.lastError.message);
                    alert('error of connection press F5')
                    btnTranslate.remove();
                    return;
                }
                responseArea(response.result);
                btnTranslate.remove();
            }
        )
    }

    document.body.appendChild(btnTranslate);
}


function responseArea(text){
    document.getElementById('responseArea')?.remove();

    const responseArea = document.createElement('p');

    responseArea.id = 'responseArea';
    responseArea.textContent = text;
    responseArea.style.cssText = `
    position:fixed;
    width: 140px;
    top: 100px;
    right: 20px;
    padding: 8px 14px;
    background: black;
    color: white;
    border: none;
    border-radius: 3px;
    font-size: 13px;
    z-index: 999999;
    overflow-wrap: break-word;
    `;

    document.body.appendChild(responseArea);

}