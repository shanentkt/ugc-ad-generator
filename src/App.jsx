import { useState, useRef } from 'react'

const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function App() {
  const [form, setForm] = useState({
    productName: '',
    features: '',
    videoSetting: 'professional',
  })
  const [productPhoto, setProductPhoto] = useState(null)
  const [avatar, setAvatar] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [status, setStatus] = useState('idle') // idle | processing | success | error
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const photoRef = useRef()
  const avatarRef = useRef()

  function handleFile(e, setter, previewSetter) {
    const file = e.target.files[0]
    if (!file) return
    setter(file)
    const url = URL.createObjectURL(file)
    previewSetter(url)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('processing')
    setError(null)
    setResult(null)

    try {
      const payload = {
        productName: form.productName,
        features: form.features,
        videoSetting: form.videoSetting,
      }

      if (productPhoto) {
        payload.productPhoto = await fileToBase64(productPhoto)
        payload.productPhotoName = productPhoto.name
      }
      if (avatar) {
        payload.avatar = await fileToBase64(avatar)
        payload.avatarName = avatar.name
      }

      const res = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (data.success) {
        setStatus('success')
        setResult(data)
      } else {
        setStatus('error')
        setError(data.message || 'Workflow returned an error')
      }
    } catch (err) {
      setStatus('error')
      setError(err.message || 'Failed to connect to n8n webhook')
    }
  }

  function reset() {
    setStatus('idle')
    setResult(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight">UGC Ad Generator</h1>
          <span className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded">
            Powered by n8n
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid lg:grid-cols-2 gap-10">
          {/* Left: Form */}
          <div>
            <h2 className="text-2xl font-semibold mb-1">Create Your Ad</h2>
            <p className="text-gray-400 mb-8 text-sm">
              Fill in your product details and we'll generate a UGC-style video ad.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Product Name */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={form.productName}
                  onChange={(e) => setForm({ ...form, productName: e.target.value })}
                  placeholder="e.g. Midnight Cologne"
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition"
                />
              </div>

              {/* Product Photo */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Product Photo
                </label>
                <div
                  onClick={() => photoRef.current.click()}
                  className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center cursor-pointer hover:border-purple-500 transition"
                >
                  {photoPreview ? (
                    <img src={photoPreview} alt="Product" className="max-h-40 mx-auto rounded" />
                  ) : (
                    <p className="text-gray-500 text-sm">Click to upload product image</p>
                  )}
                  <input
                    ref={photoRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFile(e, setProductPhoto, setPhotoPreview)}
                  />
                </div>
              </div>

              {/* Avatar */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Avatar / Presenter
                </label>
                <div
                  onClick={() => avatarRef.current.click()}
                  className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center cursor-pointer hover:border-purple-500 transition"
                >
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="max-h-40 mx-auto rounded" />
                  ) : (
                    <p className="text-gray-500 text-sm">Click to upload avatar image</p>
                  )}
                  <input
                    ref={avatarRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFile(e, setAvatar, setAvatarPreview)}
                  />
                </div>
              </div>

              {/* Features */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Key Features
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.features}
                  onChange={(e) => setForm({ ...form, features: e.target.value })}
                  placeholder="Long-lasting scent, premium ingredients, travel-friendly size..."
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition resize-none"
                />
              </div>

              {/* Video Setting */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Video Setting
                </label>
                <select
                  value={form.videoSetting}
                  onChange={(e) => setForm({ ...form, videoSetting: e.target.value })}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition"
                >
                  <option value="professional">Professional Studio</option>
                  <option value="casual">Casual / Home</option>
                  <option value="outdoor">Outdoor</option>
                  <option value="lifestyle">Lifestyle</option>
                </select>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={status === 'processing'}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white font-medium py-3 rounded-lg transition flex items-center justify-center gap-2"
              >
                {status === 'processing' ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Processing...
                  </>
                ) : (
                  'Generate Ad'
                )}
              </button>
            </form>
          </div>

          {/* Right: Result */}
          <div className="flex flex-col">
            <h2 className="text-2xl font-semibold mb-1">Result</h2>
            <p className="text-gray-400 mb-8 text-sm">
              Your generated ad will appear here.
            </p>

            <div className="flex-1 bg-gray-900 border border-gray-800 rounded-xl p-6 flex items-center justify-center min-h-[400px]">
              {status === 'idle' && (
                <p className="text-gray-600 text-center">
                  Fill in the form and click Generate to create your UGC ad.
                </p>
              )}

              {status === 'processing' && (
                <div className="text-center">
                  <svg className="animate-spin h-10 w-10 text-purple-500 mx-auto mb-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <p className="text-purple-400 font-medium">1 Job Processing</p>
                  <p className="text-gray-500 text-sm mt-1">This may take a minute...</p>
                </div>
              )}

              {status === 'error' && (
                <div className="text-center">
                  <div className="text-red-400 text-4xl mb-3">!</div>
                  <p className="text-red-400 font-medium mb-2">Generation Failed</p>
                  <p className="text-gray-500 text-sm mb-4">{error}</p>
                  <button
                    onClick={reset}
                    className="text-purple-400 hover:text-purple-300 text-sm underline"
                  >
                    Try again
                  </button>
                </div>
              )}

              {status === 'success' && result && (
                <div className="w-full space-y-4">
                  <p className="text-green-400 font-medium">{result.message}</p>

                  {result.data?.videoUrl && (
                    <div className="rounded-lg overflow-hidden bg-black">
                      <video
                        src={result.data.videoUrl}
                        controls
                        className="w-full"
                      />
                    </div>
                  )}

                  <div className="flex gap-3">
                    {result.data?.videoUrl && (
                      <a
                        href={result.data.videoUrl}
                        download
                        className="flex-1 text-center bg-gray-800 hover:bg-gray-700 text-white py-2 rounded-lg text-sm transition"
                      >
                        Download Video
                      </a>
                    )}
                    <button
                      onClick={reset}
                      className="flex-1 text-center bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg text-sm transition"
                    >
                      Create Another
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
