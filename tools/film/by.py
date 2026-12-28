import json,subprocess,sys
s=open('tb.py').read();a=s.index("    room('c9',30)");b=s.index("    print('after'")
W=int(sys.argv[2]) if len(sys.argv)>2 else 402;H=int(sys.argv[3]) if len(sys.argv)>3 else 874
body="".join(f"    room('{c}',{n});snap('y{i}')\n" for i,(c,n) in enumerate([x.split(':') for x in sys.argv[1].split(',')]))
s=s[:a]+body+s[b:].replace("    print('after'","    if 0:print('after'",1);s=s.replace("'width':402,'height':874",f"'width':{W},'height':{H}").replace('8261','8262')
exec(compile(s,'x','exec'))
