chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Background получил сообщение:', message.action);
    
    if (message.action == "textSelected"){
        console.log("Background received text: " + message.text);

        chrome.storage.session.set({lastText: message.text});
    }

    if(message.action == "askGemini"){
        chrome.storage.sync.get('apiKey', async ({apiKey}) => {
            try{
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: `Дай ответ(только ответ без объяснения коротко и ясно): "${message.text}"`
                            }]
                        }]
                    })
                });

                const data = await response.json();
                console.log('Ответ от Gemini:', JSON.stringify(data));
                if(data.error){
                    sendResponse({result: '⚠️ Error API: ' + data.error.message});
                    return;
                }

                const result = data.candidates[0].content.parts[0].text;
                sendResponse({result});
            }catch(error) {
                sendResponse({result: 'Error' + error.message});
            }
        });
        return true;
    }

    if(message.action == "askGeminiToTranslate"){
        chrome.storage.sync.get('apiKey', async ({apiKey}) => {
            try{
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: `Переведи на казахский(только сам перевод без длинного текста): "${message.text}"`
                            }]
                        }]
                    })
                });  

                const data = await response.json();
                console.log('Ответ от Gemini:', JSON.stringify(data));
                if(data.error){
                    sendResponse({result: '⚠️ Error API: ' + data.error.message});
                    return;
                }
                const result = data.candidates[0].content.parts[0].text;
                console.log({result});
                sendResponse({result});
            }catch(error){
                sendResponse({result: 'Error' + error.message});
            }
        });
        return true;
    }




//Image analyze
    if(message.action == "analyzeImage"){
        chrome.storage.sync.get('apiKey', async ({apiKey}) => {
            try{
                const response = await fetch (
                    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`,
                    {
                        method: 'POST',
                        headers: {'Content-Type' : 'application/json'},
                        body: JSON.stringify({
                            contents: [{
                                parts: [
                                    {

                                        inline_data: {
                                            mime_type: message.mimeType, 
                                            data: message.base64
                                        }
                                    },
                                    { text: message.question }
                                ]
                            }]
                        })
                    }
                );

                const data = await response.json();
                if(data.error) {
                    sendResponse({result: '⚠️ ' + data.error.message});
                    return;
                }
                const result = data.candidates[0].content.parts[0].text;
                sendResponse({result});
            }catch(error){
                sendResponse({result: 'Error' + error.message});
            }
        });
        return true;
    }


});