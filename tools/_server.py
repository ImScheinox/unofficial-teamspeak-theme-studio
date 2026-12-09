import http.server,threading,functools,os,socket
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def serve():
    s=socket.socket();s.bind(('127.0.0.1',0));port=s.getsockname()[1];s.close()
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a):pass
    h=functools.partial(Q,directory=ROOT)
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),h);threading.Thread(target=srv.serve_forever,daemon=True).start()
    return f'http://127.0.0.1:{port}/index.html'
def launch_args():
    exe=os.environ.get('CHROME')
    return {'executable_path':exe} if exe else {}
