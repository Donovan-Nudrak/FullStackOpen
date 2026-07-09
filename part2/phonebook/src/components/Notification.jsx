const Notification = ({ message, type }) => {
  if (!message) return null

  const style = {
    color: type === 'error' ? 'red' : 'green',
    background: '#f0f0f0',
    border: `2px solid ${type === 'error' ? 'red' : 'green'}`,
    padding: '10px',
    marginBottom: '10px',
    fontSize: '18px'
  }

  return <div style={style}>{message}</div>
}

export default Notification
