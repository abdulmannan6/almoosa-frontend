export const utilService = {
    getFilePathWithBackend,
    fileToBase64,
    base64ToFile
}

function getFilePathWithBackend(path){
    if(path.includes('http')){
        return path;
    }else{
        return 'http://172.18.3.196:3000/' + path;
    }
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  }

  function base64ToFile(base64String, fileName, mimeType) {
    let arr = base64String.split(",");
    let byteString = atob(arr[1]); // Decode Base64
    let mime = mimeType || arr[0].match(/:(.*?);/)[1]; // Extract MIME type
    let byteNumbers = new Uint8Array(byteString.length);
  
    for (let i = 0; i < byteString.length; i++) {
      byteNumbers[i] = byteString.charCodeAt(i);
    }
  
    let file = new File([byteNumbers], fileName, { type: mime });
    return file;
  }