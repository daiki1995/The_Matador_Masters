const bull = document.getElementById('bull');
const matador = document.getElementById('matador');
const message = document.getElementById('message');
const actionButton = document.getElementById('action-button');
const jumpButton = document.getElementById('jump-button');
const startScreen = document.getElementById('start-screen');
const cape = document.getElementById('cape');

let gameRunning = false;
let gameStarted = false;
let score = 0;
let round = 1;
let bullType = 'normal'; // 'normal' or 'angry'
let isJumping = false;

// タイミング判定用のパラメータ
const BULL_SPEED = 200;
let PERFECT_ZONE = 60;
let bullSpeed = 3; // 基本速度

// 牛の動きに関する変数
let bullPosition = 0;
let matadorPosition = 0;

// 難易度調整関数
function adjustDifficulty() {
    // 3ラウンドごとに速度アップ
    bullSpeed = 3 + Math.floor(round / 3);
    
    // 5ラウンドごとにタイミングゾーン縮小
    PERFECT_ZONE = Math.max(40, 60 - Math.floor(round / 5) * 5);
    
    // 7ラウンド以降は怒り牛が出現する可能性
    if (round >= 7 && Math.random() < 0.3 + (round - 7) * 0.1) {
        bullType = 'angry';
        bull.classList.add('angry-bull');
        message.textContent = '🔥 怒り牛！ジャンプで避けろ！ 🔥';
    } else {
        bullType = 'normal';
        bull.classList.remove('angry-bull');
    }
}

// ジャンプアクション
function performJump() {
    if (isJumping) return;
    
    isJumping = true;
    matador.classList.add('jumping');
    
    setTimeout(() => {
        isJumping = false;
        matador.classList.remove('jumping');
    }, 600);
}

// ゲームループとアニメーション
function gameLoop(timestamp) {
    if (!gameRunning) return;

    // 牛を動かす（難易度に応じた速度）
    bullPosition += bullSpeed;
    bull.style.left = bullPosition + 'px';

    // マタドールの実際の位置を取得
    const matadorRect = matador.getBoundingClientRect();
    const arenaRect = document.getElementById('arena').getBoundingClientRect();
    matadorPosition = matadorRect.left - arenaRect.left;

    const distanceToMatador = matadorPosition - bullPosition;

    // タイミングヒントの表示
    if (bullType === 'normal') {
        if (distanceToMatador <= 120 && distanceToMatador > PERFECT_ZONE) { /* 100 -> 120 に調整 */
            message.textContent = '⚠️ もうすぐ！マント構えて！';
        } else if (distanceToMatador <= PERFECT_ZONE && distanceToMatador > 0) {
            message.textContent = '🎯 今だ！スペースでマント！';
        }
    } else if (bullType === 'angry') {
        if (distanceToMatador <= 140 && distanceToMatador > 60) { /* 120 -> 140 に調整 */
            message.textContent = '🔥 準備！↑キーでジャンプ！';
        } else if (distanceToMatador <= 60 && distanceToMatador > 0) {
            message.textContent = '⬆️ ジャンプ！今だ！';
        }
    }

    // 失敗判定
    if (bullPosition >= matadorPosition + 120) { /* 100 -> 120 に調整 */
        if (bullType === 'angry' && !isJumping) {
            endRound('💥 怒り牛に踏み潰された！');
        } else if (bullType === 'normal') {
            endRound('❌ 失敗！牛が通り過ぎました');
        }
        return;
    }
    
    requestAnimationFrame(gameLoop);
}

// ゲーム画面を表示
function showGameScreen() {
    startScreen.style.display = 'none';
    document.getElementById('arena').style.display = 'block';
    document.getElementById('ui').style.display = 'block';
    document.getElementById('timing-bar').style.display = 'block';
    actionButton.style.display = 'block';
    jumpButton.style.display = 'block';
}

// スタート画面を表示
function showStartScreen() {
    startScreen.style.display = 'block';
    document.getElementById('arena').style.display = 'none';
    document.getElementById('ui').style.display = 'none';
    document.getElementById('timing-bar').style.display = 'none';
    actionButton.style.display = 'none';
    jumpButton.style.display = 'none';
}

// アクションイベントリスナー（マント専用）
function handleCapeAction() {
    if (!gameRunning || !gameStarted) return;
    if (bullType === 'angry') return; // 怒り牛にはマント無効

    // マント振りアニメーション
    cape.classList.add('cape-wave');
    setTimeout(() => {
        cape.classList.remove('cape-wave');
    }, 500);

    const distanceToMatador = matadorPosition - bullPosition;
    showTimingFeedback(distanceToMatador);
    
    if (Math.abs(distanceToMatador) <= PERFECT_ZONE) {
        // 成功！
        gameRunning = false;
        message.textContent = '🎉 オレ！(Olé!) 🎉';
        score += 100;
        document.getElementById('score').textContent = 'スコア: ' + score;

        bull.style.transform = 'translateX(1000px) scaleX(-1)';
        setTimeout(() => {
            if (gameStarted) {
                round++;
                startRound();
            }
        }, 2000);

    } else if (distanceToMatador < -30) {
        endRound('💥 接触！遅すぎます');
    } else if (distanceToMatador > PERFECT_ZONE && distanceToMatador <= 120) {
        message.textContent = `⚡ 惜しい！もう少し待って`;
    } else {
        message.textContent = `😓 早すぎます`;
    }
}

// ジャンプアクションイベントリスナー
function handleJumpAction() {
    if (!gameRunning || !gameStarted) return;

    performJump();
    
    const distanceToMatador = matadorPosition - bullPosition;
    
    if (bullType === 'angry') {
        // 怒り牛の場合：ジャンプが正解
        if (Math.abs(distanceToMatador) <= 60 && isJumping) {
            // ジャンプ成功！
            gameRunning = false;
            message.textContent = '🎉 見事なジャンプ！ 🎉';
            score += 150; // 怒り牛は高得点
            document.getElementById('score').textContent = 'スコア: ' + score;
            
            bull.style.transform = 'translateX(1000px) scaleX(-1)';
            setTimeout(() => {
                if (gameStarted) {
                    round++;
                    startRound();
                }
            }, 2000);
        } else if (distanceToMatador < -20) {
            endRound('💥 怒り牛に踏み潰された！');
        } else {
            message.textContent = `⬆️ タイミングを合わせて！`;
        }
    } else {
        // 通常牛の場合：ジャンプは無駄だが反応する
        message.textContent = `🤷‍♂️ 通常牛にジャンプは無意味！マントを使え！`;
    }
}

// タイミングフィードバック表示
function showTimingFeedback(distance) {
    const timingIndicator = document.createElement('div');
    timingIndicator.style.cssText = `
        position: absolute;
        left: ${bullPosition + 40}px;
        bottom: 120px;
        font-size: 14px;
        font-weight: bold;
        z-index: 100;
        animation: fadeOut 1s ease-out forwards;
        text-shadow: 1px 1px 2px rgba(0,0,0,0.8);
    `;
    
    if (Math.abs(distance) <= PERFECT_ZONE) {
        timingIndicator.textContent = 'PERFECT!';
        timingIndicator.style.color = '#00FF00';
    } else if (distance > PERFECT_ZONE) {
        timingIndicator.textContent = `早い! (${Math.round(distance)}px)`;
        timingIndicator.style.color = '#FFA500';
    } else {
        timingIndicator.textContent = `遅い! (${Math.round(Math.abs(distance))}px)`;
        timingIndicator.style.color = '#FF4500';
    }
    
    document.getElementById('arena').appendChild(timingIndicator);
    
    setTimeout(() => {
        if (timingIndicator.parentNode) {
            timingIndicator.parentNode.removeChild(timingIndicator);
        }
    }, 1000);
}

// タイミングゾーンの表示
function showTimingZone() {
    const timingZone = document.createElement('div');
    timingZone.id = 'timing-zone';
    timingZone.style.cssText = `
        position: absolute;
        left: ${matadorPosition - PERFECT_ZONE}px;
        bottom: 50px;
        width: ${PERFECT_ZONE * 2}px;
        height: 60px;
        background: rgba(0, 255, 0, 0.3);
        border: 3px dashed #00FF00;
        border-radius: 10px;
        z-index: 1;
        animation: timingPulse 1s infinite alternate;
    `;
    
    document.getElementById('arena').appendChild(timingZone);
    
    // 警告ゾーンも追加（早めの警告）
    const warningZone = document.createElement('div');
    warningZone.id = 'warning-zone';
    warningZone.style.cssText = `
        position: absolute;
        left: ${matadorPosition - 120}px;
        bottom: 50px;
        width: 60px;
        height: 60px;
        background: rgba(255, 165, 0, 0.2);
        border: 2px dashed #FFA500;
        border-radius: 10px;
        z-index: 1;
    `;
    
    document.getElementById('arena').appendChild(warningZone);
}

// ラウンド開始
function startRound() {
    if (!gameStarted) return;
    
    showGameScreen();
    
    // 難易度調整
    adjustDifficulty();
    
    // UI更新
    document.getElementById('ole-gauge').textContent = `ラウンド: ${round} | 速度: ${bullSpeed}`;
    
    // 既存のゾーンを削除
    const existingZone = document.getElementById('timing-zone');
    const existingWarning = document.getElementById('warning-zone');
    if (existingZone) existingZone.remove();
    if (existingWarning) existingWarning.remove();
    
    bullPosition = -100;
    bull.style.left = bullPosition + 'px';
    bull.style.transform = 'scaleX(-1)';

    // マタドール位置を取得してタイミングゾーンを表示
    setTimeout(() => {
        const matadorRect = matador.getBoundingClientRect();
        const arenaRect = document.getElementById('arena').getBoundingClientRect();
        matadorPosition = matadorRect.left - arenaRect.left;
        if (bullType === 'normal') {
            showTimingZone();
        }
    }, 100);

    if (bullType === 'angry') {
        message.textContent = '🔥 怒り牛接近！ジャンプの準備を！';
    } else {
        message.textContent = `ラウンド ${round} - 構えろ！`;
    }
    
    gameRunning = true;
    requestAnimationFrame(gameLoop);
}

// ラウンド終了
function endRound(reason) {
    gameRunning = false;
    message.innerHTML = `
        <div style="text-align: center;">
            <p>${reason}</p>
            <p>ラウンド ${round} 終了</p>
            <p>最終スコア: ${score}</p>
            <button id="restart-btn" style="
                font-size: 16px; 
                padding: 8px 16px; 
                background: #ff6b35; 
                color: white; 
                border: none; 
                border-radius: 5px; 
                cursor: pointer; 
                margin-top: 10px;
            ">もう一度プレイ</button>
        </div>
    `;
    
    document.getElementById('restart-btn').addEventListener('click', () => {
        score = 0;
        round = 1;
        bullSpeed = 3;
        PERFECT_ZONE = 60;
        document.getElementById('score').textContent = 'スコア: ' + score;
        startRound();
    });
}

// 初期化とイベント設定
document.addEventListener('DOMContentLoaded', () => {
    actionButton.addEventListener('click', handleCapeAction);
    jumpButton.addEventListener('click', handleJumpAction);
    
    document.addEventListener('keydown', (e) => {
        console.log('Key pressed:', e.code); // デバッグ用
        
        if (e.code === 'Space') {
            handleCapeAction();
            e.preventDefault();
        } else if (e.code === 'ArrowUp' || e.key === 'ArrowUp') {
            console.log('Jump key detected'); // デバッグ用
            handleJumpAction();
            e.preventDefault();
        }
    });

    // スタートボタンのイベントリスナー
    document.getElementById('start-game-btn').addEventListener('click', () => {
        gameStarted = true;
        startRound();
    });

    showStartScreen();
});