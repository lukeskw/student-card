const MAX_FILE_SIZE = 8 * 1024 * 1024
const MAX_DATA_URL_LENGTH = 180000

export async function preparePhoto(file: File | null) {
  if (!file || file.size === 0) return ''
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Selecione uma imagem JPEG, PNG ou WebP.')
  }
  if (file.size > MAX_FILE_SIZE) throw new Error('A foto deve ter no máximo 8 MB.')

  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Não foi possível processar a foto.')
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    for (const quality of [0.8, 0.65, 0.5, 0.35]) {
      const result = canvas.toDataURL('image/jpeg', quality)
      if (result.length <= MAX_DATA_URL_LENGTH) return result
    }
    throw new Error('Não foi possível reduzir a foto. Escolha uma imagem menor.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
