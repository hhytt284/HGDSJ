import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np
plt.rcParams['font.family']='DejaVu Sans'
fig,ax=plt.subplots(figsize=(14,7))
# pedestal
ax.add_patch(plt.Rectangle((-1.1,0),2.2,2.6,fill=False,lw=2))
ax.add_patch(plt.Rectangle((-1.3,2.6),2.6,0.5,fill=False,lw=2))
ax.plot([-3,24],[0,0],'k',lw=2)
ax.text(0,1.2,'Pedestal\nD~2000 slew ring',ha='center',fontsize=9)
# boom foot
A=np.array([0.4,3.6])
for ang,L,lab,col in [(0,22.6,'3t @ R22m (boom horiz.)','tab:red'),(38,17.5,'8t @ R15m','tab:orange'),(71,10.5,'15t @ R5m','tab:green')]:
    tip=A+L*np.array([np.cos(np.radians(ang)),np.sin(np.radians(ang))])
    ax.plot([A[0],tip[0]],[A[1],tip[1]],color=col,lw=5,alpha=.75)
    ax.plot([tip[0],tip[0]],[tip[1],1.0],color=col,lw=1,ls='--')
    ax.plot(tip[0],1.0,marker='v',color=col,ms=10)
    ax.annotate(lab,tip,fontsize=10,color=col,xytext=(6,6),textcoords='offset points')
# luffing cylinder schematic
ax.plot([-0.6,5.2],[3.1,3.75],'b',lw=4,alpha=.6); ax.text(2.2,2.75,'2x luffing cyl.\n220/160',fontsize=8,color='b')
for R in [5,15,22]:
    ax.annotate('',xy=(R,-0.7),xytext=(0,-0.7),arrowprops=dict(arrowstyle='<->'))
    ax.text(R/2,-1.15,f'R{R}m',ha='center',fontsize=9)
ax.set_xlim(-3,25); ax.set_ylim(-1.8,15); ax.set_aspect('equal'); ax.grid(alpha=.3)
ax.set_title('3T22M Telescopic Boom Marine Crane - GA Schematic (not for fabrication)\nBV NR526 + API Spec 2C, harbour, no personnel',fontsize=12)
ax.set_xlabel('Radius from slew centre (m)'); ax.set_ylabel('Height above deck (m)')
plt.tight_layout(); plt.savefig('/home/hatch/workspace/your_files/3T22M-GA总布置示意图.png',dpi=200)
print("ok")
