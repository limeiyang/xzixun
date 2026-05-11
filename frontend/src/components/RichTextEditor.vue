<template>
  <div class="rich-text-editor">
    <div ref="editorRef" class="editor-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue'
import Quill from 'quill'
import 'quill/dist/quill.snow.css'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

const editorRef = ref(null)
let quillInstance = null

const toolbarOptions = [
  ['bold', 'italic', 'underline', 'strike'],
  ['blockquote', 'code-block'],
  [{ 'header': 1 }, { 'header': 2 }],
  [{ 'list': 'ordered' }, { 'list': 'bullet' }],
  [{ 'script': 'sub' }, { 'script': 'super' }],
  [{ 'indent': '-1' }, { 'indent': '+1' }],
  [{ 'direction': 'rtl' }],
  [{ 'size': ['small', false, 'large', 'huge'] }],
  [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
  [{ 'color': [] }, { 'background': [] }],
  [{ 'font': [] }],
  [{ 'align': [] }],
  ['link', 'image'],
  ['clean']
]

onMounted(() => {
  quillInstance = new Quill(editorRef.value, {
    theme: 'snow',
    modules: {
      toolbar: {
        container: toolbarOptions,
        handlers: {
          image: imageHandler
        }
      }
    },
    placeholder: '请输入文章内容...'
  })

  quillInstance.root.innerHTML = props.modelValue

  quillInstance.on('text-change', () => {
    emit('update:modelValue', quillInstance.root.innerHTML)
  })
})

watch(() => props.modelValue, (newVal) => {
  if (quillInstance && quillInstance.root.innerHTML !== newVal) {
    quillInstance.root.innerHTML = newVal
  }
})

const imageHandler = () => {
  const input = document.createElement('input')
  input.setAttribute('type', 'file')
  input.setAttribute('accept', 'image/*')
  input.click()

  input.onchange = async () => {
    const file = input.files[0]
    if (file) {
      console.log(`[UPLOAD DEBUG] File name: ${file.name}, size: ${file.size} bytes`)
      const formData = new FormData()
      formData.append('image', file)

      try {
        const response = await fetch('http://localhost:5001/api/upload/image', {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        })
        console.log(`[UPLOAD DEBUG] Response status: ${response.status}`)
        const result = await response.json()
        console.log(`[UPLOAD DEBUG] Response:`, result)
        if (result.success) {
          const range = quillInstance.getSelection()
          quillInstance.insertEmbed(range.index, 'image', result.url)
        } else {
          alert('图片上传失败: ' + (result.message || '未知错误'))
        }
      } catch (error) {
        console.error('[UPLOAD DEBUG] Error:', error)
        alert('图片上传失败: ' + error.message)
      }
    }
  }
}

const getContent = () => {
  return quillInstance?.root.innerHTML || ''
}

defineExpose({
  getContent
})

onUnmounted(() => {
  if (quillInstance) {
    quillInstance = null
  }
})
</script>

<style scoped>
.rich-text-editor {
  width: 100%;
}

.editor-container {
  min-height: 300px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

:deep(.ql-toolbar) {
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  background: #f9f9f9;
}

:deep(.ql-container) {
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  min-height: 300px;
}

:deep(.ql-editor) {
  min-height: 300px;
}
</style>