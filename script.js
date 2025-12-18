document.addEventListener('DOMContentLoaded', () => {
    const totalAmountInput = document.getElementById('total-amount');
    const numPeopleInput = document.getElementById('num-people');
    const calculateBtn = document.getElementById('calculate-btn');
    const perPersonAmountSpan = document.getElementById('per-person-amount');
    const remainderAmountSpan = document.getElementById('remainder-amount');
    // const themeToggle = document.getElementById('theme-toggle'); // 削除
    const shareBtn = document.getElementById('share-btn');
    const calculationHistory = document.getElementById('calculation-history');
    const clearHistoryBtn = document.getElementById('clear-history-btn');

    // --- テーマの切り替え機能に関するコードを全て削除 ---
    // const savedTheme = localStorage.getItem('theme');
    // if (savedTheme === 'dark') {
    //     document.body.classList.add('dark-mode');
    //     themeToggle.checked = true;
    // }

    // themeToggle.addEventListener('change', () => {
    //     if (themeToggle.checked) {
    //         document.body.classList.add('dark-mode');
    //         localStorage.setItem('theme', 'dark');
    //     } else {
    //         document.body.classList.remove('dark-mode');
    //         localStorage.setItem('theme', 'light');
    //     }
    // });

    // --- 入力値のバリデーションと計算ロジック ---
    calculateBtn.addEventListener('click', () => {
        const totalAmount = parseInt(totalAmountInput.value, 10);
        const numPeople = parseInt(numPeopleInput.value, 10);

        // 自然数チェック
        if (isNaN(totalAmount) || totalAmount <= 0) {
            alert('合計金額は1以上の自然数を入力してください。');
            totalAmountInput.focus();
            return;
        }
        if (isNaN(numPeople) || numPeople <= 0) {
            alert('参加人数は1以上の自然数を入力してください。');
            numPeopleInput.focus();
            return;
        }

        const perPerson = Math.floor(totalAmount / numPeople); // 端数切り捨て
        const remainder = totalAmount % numPeople; // 端数

        perPersonAmountSpan.textContent = perPerson;
        remainderAmountSpan.textContent = remainder;

        saveCalculationToHistory(totalAmount, numPeople, perPerson, remainder);
    });

    // --- 履歴の保存と表示 ---
    function saveCalculationToHistory(total, people, perPerson, remainder) {
        const history = JSON.parse(localStorage.getItem('splitwiseHistory')) || [];
        const newEntry = {
            id: Date.now(), // ユニークなID
            total: total,
            people: people,
            perPerson: perPerson,
            remainder: remainder,
            date: new Date().toLocaleString()
        };
        history.push(newEntry);
        localStorage.setItem('splitwiseHistory', JSON.stringify(history));
        renderHistory();
    }

    function renderHistory() {
        const history = JSON.parse(localStorage.getItem('splitwiseHistory')) || [];
        calculationHistory.innerHTML = ''; // 既存の履歴をクリア

        if (history.length === 0) {
            const noHistoryItem = document.createElement('li');
            noHistoryItem.textContent = 'まだ履歴はありません。';
            calculationHistory.appendChild(noHistoryItem);
            return;
        }

        history.forEach(entry => {
            const listItem = document.createElement('li');
            listItem.innerHTML = `
                <span>
                    ${entry.date}: ${entry.total}円を${entry.people}人で割り勘 →
                    一人 ${entry.perPerson}円 (端数 ${entry.remainder}円)
                </span>
                <button class="remove-history-item" data-id="${entry.id}">削除</button>
            `;
            calculationHistory.appendChild(listItem);
        });

        // 削除ボタンのイベントリスナーを設定
        document.querySelectorAll('.remove-history-item').forEach(button => {
            button.addEventListener('click', (event) => {
                const idToRemove = parseInt(event.target.dataset.id, 10);
                removeHistoryItem(idToRemove);
            });
        });
    }

    function removeHistoryItem(id) {
        let history = JSON.parse(localStorage.getItem('splitwiseHistory')) || [];
        history = history.filter(entry => entry.id !== id);
        localStorage.setItem('splitwiseHistory', JSON.stringify(history));
        renderHistory();
    }

    // 履歴クリアボタン
    clearHistoryBtn.addEventListener('click', () => {
        if (confirm('全ての履歴を削除してもよろしいですか？')) {
            localStorage.removeItem('splitwiseHistory');
            renderHistory();
        }
    });

    // ページロード時に履歴をレンダリング
    renderHistory();

    // --- 共有機能 ---
    shareBtn.addEventListener('click', () => {
        const totalAmount = totalAmountInput.value;
        const numPeople = numPeopleInput.value;
        const perPerson = perPersonAmountSpan.textContent;
        const remainder = remainderAmountSpan.textContent;

        if (!totalAmount || !numPeople) {
            alert('金額と人数を入力してから共有してください。');
            return;
        }

        const shareText = `割り勘計算結果:
合計金額: ${totalAmount}円
参加人数: ${numPeople}人
一人あたりの基本支払い額: ${perPerson}円
端数: ${remainder}円

#割り勘計算機`;

        // Web Share API が利用可能かチェック
        if (navigator.share) {
            navigator.share({
                title: '割り勘計算結果',
                text: shareText,
                url: window.location.href // 現在のページのURLを共有
            }).then(() => {
                console.log('共有成功');
            }).catch((error) => {
                console.error('共有失敗:', error);
                alert('共有に失敗しました。テキストをコピーしてください。\n\n' + shareText);
            });
        } else {
            // Web Share API が利用できない場合のフォールバック（テキストのコピー）
            navigator.clipboard.writeText(shareText).then(() => {
                alert('計算結果をクリップボードにコピーしました！\n\n' + shareText);
            }).catch(err => {
                console.error('クリップボードへのコピーに失敗しました', err);
                alert('クリップボードへのコピーに失敗しました。以下のテキストを手動でコピーしてください。\n\n' + shareText);
            });
        }
    });
});