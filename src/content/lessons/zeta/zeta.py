"""Critical-line zeta magnitudes at integer equal divisions, by Euler–Maclaurin."""
import cmath, math
def zeta(s,N):
    pieces=[cmath.exp(-s*math.log(k)) for k in range(1,N)]
    total=complex(math.fsum(v.real for v in pieces), math.fsum(v.imag for v in pieces))
    t=N**(-s)
    total+=t*(N/(s-1)+0.5)
    b=[1/6,-1/30,1/42,-1/30,5/66,-691/2730,7/6,-3617/510,43867/798,-174611/330]
    term=t*s/N
    for i,bernoulli in enumerate(b,1):
        total+=term*bernoulli/math.factorial(2*i)
        term*=(s+2*i-1)*(s+2*i)/N**2
    return total

def table(end=120):
    vals=[0]
    for n in range(1,end+1):
        s=.5+2j*math.pi*n/math.log(2)
        N=math.ceil(abs(s))+50
        z=zeta(s,N)
        assert abs(z-zeta(s,2*N))<1e-9
        vals.append(round(abs(z),8))
    return vals
if __name__=='__main__':
    vals=table()
    print([(i,x) for i,x in enumerate(vals) if i and x>max(vals[:i])])
    print('31',vals[31],'53',vals[53])
