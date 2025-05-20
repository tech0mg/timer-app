import { useState, useRef, ChangeEvent } from 'react'

export default function Home() {
  // モード選択のための状態
  const [mode, setMode] = useState<'countUp' | 'countDown'>('countUp')
  
  // カウントアップとカウントダウン用の状態
  const [seconds, setSeconds] = useState(0)
  const [countdownInput, setCountdownInput] = useState(60) // デフォルト60秒
  const [isActive, setIsActive] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // カウントアップタイマーの開始
  const startCountUpTimer = () => {
    if (!isActive) {
      setIsActive(true)
      intervalRef.current = setInterval(() => setSeconds(sec => sec + 1), 1000)
    }
  }

  // カウントダウンタイマーの開始
  const startCountDownTimer = () => {
    if (!isActive && seconds > 0) {
      setIsActive(true)
      intervalRef.current = setInterval(() => {
        setSeconds(sec => {
          if (sec <= 1) {
            if (intervalRef.current) clearInterval(intervalRef.current)
            setIsActive(false)
            return 0
          }
          return sec - 1
        })
      }, 1000)
    }
  }

  // タイマーの停止
  const stopTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    setIsActive(false)
  }

  // タイマーのリセット
  const resetTimer = () => {
    stopTimer()
    if (mode === 'countUp') {
      setSeconds(0)
    } else {
      setSeconds(countdownInput)
    }
  }

  // カウントダウン初期値の変更ハンドラー
  const handleCountdownInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value)
    if (!isNaN(value) && value >= 0) {
      setCountdownInput(value)
      if (!isActive && mode === 'countDown') {
        setSeconds(value)
      }
    }
  }

  // モード切替ハンドラー
  const handleModeChange = (newMode: 'countUp' | 'countDown') => {
    if (isActive) {
      stopTimer()
    }
    setMode(newMode)
    if (newMode === 'countUp') {
      setSeconds(0)
    } else {
      setSeconds(countdownInput)
    }
  }

  // スタイル定義
  const buttonStyle = {
    padding: '10px 20px',
    margin: '0 10px',
    fontSize: '16px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 'bold',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
    transition: 'all 0.3s ease'
  }

  const startButtonStyle = {
    ...buttonStyle,
    backgroundColor: isActive ? '#cccccc' : '#4CAF50',
    color: 'white',
  }

  const stopButtonStyle = {
    ...buttonStyle,
    backgroundColor: !isActive ? '#cccccc' : '#f44336',
    color: 'white',
  }

  const resetButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#2196F3',
    color: 'white',
  }

  const modeButtonStyle = {
    padding: '8px 16px',
    margin: '0 5px',
    fontSize: '14px',
    borderRadius: '4px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 'bold',
    transition: 'all 0.2s ease'
  }

  const activeModeStyle = {
    ...modeButtonStyle,
    backgroundColor: '#333',
    color: 'white',
  }

  const inactiveModeStyle = {
    ...modeButtonStyle,
    backgroundColor: '#f0f0f0',
    color: '#333',
  }

  return (
    <main style={{ 
      textAlign: 'center', 
      marginTop: '1rem',
      fontFamily: 'sans-serif',
      maxWidth: '600px',
      margin: '0 auto',
      padding: '20px'
    }}>
      <h1 style={{ 
        color: '#333',
        marginBottom: '20px',
        fontSize: '32px'
      }}>Timer App</h1>

      {/* モード切り替えメニュー */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '20px',
      }}>
        <button 
          onClick={() => handleModeChange('countUp')}
          style={mode === 'countUp' ? activeModeStyle : inactiveModeStyle}>
          カウントアップ
        </button>
        <button 
          onClick={() => handleModeChange('countDown')}
          style={mode === 'countDown' ? activeModeStyle : inactiveModeStyle}>
          カウントダウン
        </button>
      </div>

      {/* カウントダウン設定（カウントダウンモードの場合のみ表示） */}
      {mode === 'countDown' && !isActive && (
        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="countdown-input" style={{ marginRight: '10px' }}>
            カウントダウン秒数:
          </label>
          <input
            id="countdown-input"
            type="number"
            min="1"
            value={countdownInput}
            onChange={handleCountdownInputChange}
            style={{
              padding: '5px 10px',
              borderRadius: '4px',
              border: '1px solid #ccc',
              width: '80px',
              fontSize: '16px'
            }}
          />
        </div>
      )}
      
      {/* タイマー表示 */}
      <div style={{ 
        fontSize: '4rem', 
        fontWeight: 'bold',
        color: mode === 'countDown' && seconds <= 10 ? '#f44336' : '#333',
        margin: '30px 0',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
        background: '#f8f8f8'
      }}>{seconds} 秒</div>
      
      {/* コントロールボタン */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center',
        gap: '20px',
        marginTop: '30px'
      }}>
        <button 
          onClick={mode === 'countUp' ? startCountUpTimer : startCountDownTimer} 
          disabled={isActive || (mode === 'countDown' && seconds === 0)}
          style={startButtonStyle}>
          Start
        </button>
        
        <button 
          onClick={stopTimer} 
          disabled={!isActive}
          style={stopButtonStyle}>
          Stop
        </button>
        
        <button 
          onClick={resetTimer}
          style={resetButtonStyle}>
          Reset
        </button>
      </div>
    </main>
  )
}
