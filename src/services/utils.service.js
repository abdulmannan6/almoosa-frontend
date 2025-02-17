export function getFilePathWithBackend(path){
    if(path.includes('http')){
        return path;
    }else{
        return 'http://172.18.3.196:3000/' + path;
    }
}