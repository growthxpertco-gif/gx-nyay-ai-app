// Selected sections of Indian law in simple English. NOT a complete list, and not yet checked by an advocate.
// Each line: number|heading|explanation|matching section in the other code (optional).
const ACTS = [
  { id: "BNS", name: "Bharatiya Nyaya Sanhita, 2023", note: "New criminal law for offences from 1 July 2024", list: `
3(5)|Common intention|When several people commit a crime with a shared plan, each one is responsible as if they did it alone.|IPC 34
14|Mistake of fact|A person who honestly believed, because of a mistake about facts, that the law required the act is not guilty. A mistake about the law is no excuse.|IPC 76
34|Right of private defence|Something done to protect yourself or others, within the limits the law allows, is not an offence.|IPC 96
45|Abetment|Helping a crime by pushing someone to do it, planning it with them, or assisting them.|IPC 107
61|Criminal conspiracy|Two or more people agreeing to do something illegal. The agreement itself can be punished.|IPC 120A, 120B
63|Rape|Defines rape, including sex without consent or with a girl under 18.|IPC 375
64|Punishment for rape|Rigorous jail of at least 10 years, which can go up to life, and a fine.|IPC 376
74|Outraging a woman's modesty|Attacking or using force on a woman to insult her modesty. Jail of 1 to 5 years and fine.|IPC 354
75|Sexual harassment|Unwanted touching, demands for sexual favours, showing pornography or sexual remarks.|IPC 354A
77|Voyeurism|Secretly watching or recording a woman in a private act.|IPC 354C
78|Stalking|Following or repeatedly contacting a woman although she clearly does not want it, including watching her online.|IPC 354D
79|Insulting a woman's modesty|Words, gestures or acts meant to insult a woman or intrude on her privacy.|IPC 509
80|Dowry death|A woman dies unnaturally within 7 years of marriage after cruelty over dowry. Jail of at least 7 years, up to life.|IPC 304B
82|Marrying again while married|Marrying while your husband or wife is alive and the first marriage still stands. Jail up to 7 years and fine.|IPC 494
85|Cruelty by husband or relatives|A husband or his family treating a wife cruelly. Jail up to 3 years and fine.|IPC 498A
100|Culpable homicide|Causing death by an act meant, or known, to be likely to kill.|IPC 299
101|Murder|The more serious form of culpable homicide, where the intention or knowledge is of the highest degree. It has exceptions.|IPC 300
103|Punishment for murder|Death or jail for life, and a fine.|IPC 302
105|Culpable homicide not amounting to murder|Punishment when a person is killed but the act does not count as murder. Can be up to life.|IPC 304
106|Death by negligence|Causing death through a careless or rash act, for example careless driving or treatment. Jail and fine.|IPC 304A
108|Abetting suicide|Pushing or helping someone to end their life. Jail up to 10 years and fine.|IPC 306
109|Attempt to murder|Doing something that would be murder if the person had died. Jail up to 10 years, or life if someone is hurt.|IPC 307
110|Attempt to commit culpable homicide|An attempt that would have been culpable homicide, not murder, if death had followed. Jail up to 3 years, or 7 if hurt is caused.|IPC 308
111|Organised crime|Serious crimes such as kidnapping, extortion or land grabbing done by a crime group.
115|Causing hurt|Deliberately causing pain or injury. Jail up to 1 year, fine up to ₹10,000, or both.|IPC 321, 323
116|Grievous hurt|Lists serious injuries, such as losing an eye or ear, a broken bone, or danger to life.|IPC 320
117|Causing grievous hurt|Deliberately causing a serious injury. Jail up to 7 years and fine.|IPC 322, 325
118|Hurt with a dangerous weapon|Causing hurt or serious hurt with a knife, gun, fire, poison or similar. Heavier punishment.|IPC 324, 326
124|Acid attack|Causing injury with acid. Jail of at least 10 years, up to life, and a fine paid to the victim.|IPC 326A
126|Wrongful restraint|Stopping a person from going where they have a right to go.|IPC 339, 341
127|Wrongful confinement|Locking or keeping a person within limits against their will.|IPC 340, 342
131|Assault or criminal force|Punishment for using force on someone, or making them fear it, without serious provocation.|IPC 352
137|Kidnapping|Taking a child or a person away from India or from lawful guardians. Jail up to 7 years and fine.|IPC 359, 363
140|Kidnapping for ransom or to murder|Kidnapping to demand money or to kill. Very heavy punishment, including life.|IPC 364, 364A
152|Endangering India's unity|Acts that encourage armed rebellion, separation or danger to India's sovereignty.
189|Unlawful assembly|A group of five or more people with an illegal common aim.|IPC 141
191|Rioting|Force or violence used by an unlawful assembly.|IPC 146, 147
196|Promoting enmity between groups|Stirring hatred on grounds of religion, caste, language and similar.|IPC 153A
229|Giving false evidence|Punishment for lying on oath or making false evidence for a court case.|IPC 193
303|Theft|Dishonestly taking someone's movable property without consent. Jail up to 3 years, or fine, or both.|IPC 378, 379
305|Theft in a house or vehicle|Theft from a home, vehicle, place of worship or government property. Jail up to 7 years.|IPC 380
308|Extortion|Making someone hand over property or money by putting them in fear.|IPC 383, 384
309|Robbery|Theft or extortion done with violence or the fear of instant harm. Jail up to 10 years and fine.|IPC 390, 392
310|Dacoity|Robbery by five or more people. Jail up to life.|IPC 391, 395
316|Criminal breach of trust|A person trusted with property dishonestly uses or keeps it.|IPC 405, 406, 409
317|Stolen property|Keeping or dealing in property you know or believe to be stolen.|IPC 410, 411
318|Cheating|Deceiving someone so that they give property or do something that harms them. Up to 7 years where property is handed over.|IPC 415, 420
324|Mischief|Deliberately damaging property or making it less useful.|IPC 425, 426
329|Criminal trespass and house trespass|Entering or staying on another's property to commit an offence, insult or annoy.|IPC 441, 447, 448
336|Forgery|Making a false document or electronic record to cheat or cause harm.|IPC 463, 465, 468
338|Forging valuable documents|Forging a will, property paper or security. Jail up to life.|IPC 467
340|Using a forged document|Using a forged paper as if it were real.|IPC 471
351|Criminal intimidation|Threatening someone with injury to their body, name or property. Heavier if the threat is of death.|IPC 503, 506
352|Insult to provoke|Deliberately insulting a person so that they break the peace.|IPC 504
356|Defamation|Saying or publishing something that harms a person's reputation, with exceptions such as truth for public good.|IPC 499, 500` },
  { id: "IPC", name: "Indian Penal Code, 1860", note: "Old criminal law. Still applies to offences before 1 July 2024", list: `
34|Common intention|When several people act with a shared plan, each is responsible for the whole act.|BNS 3(5)
107|Abetment|Helping a crime by instigating, conspiring or assisting.|BNS 45
120B|Criminal conspiracy|Punishment for agreeing with others to commit a crime.|BNS 61
141|Unlawful assembly|Five or more people with an illegal common aim.|BNS 189
147|Rioting|Punishment for violence by an unlawful assembly.|BNS 191
149|Liability of every member of a group|Each member of an unlawful assembly is guilty of a crime done for its common aim.|BNS 190
153A|Promoting enmity between groups|Stirring hatred on grounds of religion, race, language and similar.|BNS 196
279|Rash driving on a public road|Driving so carelessly that human life is put in danger.|BNS 281
295A|Insulting religious feelings|Deliberately and maliciously insulting a religion or religious beliefs.|BNS 299
299|Culpable homicide|Causing death by an act meant, or known, to be likely to kill.|BNS 100
300|Murder|Says when culpable homicide is murder, with exceptions such as sudden grave provocation.|BNS 101
302|Punishment for murder|Death or jail for life, and a fine.|BNS 103
304|Culpable homicide not amounting to murder|Punishment for causing death where the act is not murder.|BNS 105
304A|Death by negligence|Causing death by a rash or careless act. Jail up to 2 years, fine, or both.|BNS 106
304B|Dowry death|Unnatural death of a woman within 7 years of marriage linked to dowry cruelty.|BNS 80
306|Abetting suicide|Pushing or helping someone to end their life. Jail up to 10 years and fine.|BNS 108
307|Attempt to murder|Doing an act that would be murder if death had followed. Jail up to 10 years, or life if hurt is caused.|BNS 109
308|Attempt to commit culpable homicide|An attempt that would have been culpable homicide, not murder. Jail up to 3 years, or 7 if hurt is caused.|BNS 110
312|Causing miscarriage|Causing a miscarriage other than in good faith to save the woman's life. Legal abortion is governed by a separate Act.|BNS 88
319|Hurt|Causing bodily pain, disease or weakness.|BNS 114
320|Grievous hurt|Lists serious injuries, such as fracture, loss of sight or danger to life.|BNS 116
323|Causing hurt|Punishment for deliberately causing hurt. Jail up to 1 year, fine up to ₹1,000, or both.|BNS 115
324|Hurt with a dangerous weapon|Causing hurt with a sharp or dangerous weapon or substance.|BNS 118
325|Causing grievous hurt|Punishment for deliberately causing a serious injury. Jail up to 7 years and fine.|BNS 117
326|Grievous hurt with a dangerous weapon|Serious injury caused with a dangerous weapon. Can be up to life.|BNS 118
326A|Acid attack|Injury caused by acid. Jail of at least 10 years, up to life, and fine.|BNS 124
341|Wrongful restraint|Punishment for blocking a person's way.|BNS 126
342|Wrongful confinement|Punishment for keeping a person confined against their will.|BNS 127
354|Outraging a woman's modesty|Assault or force on a woman to insult her modesty.|BNS 74
354A|Sexual harassment|Unwanted physical contact, demands for sexual favours or sexual remarks.|BNS 75
354D|Stalking|Following or repeatedly contacting a woman who does not want it.|BNS 78
363|Kidnapping|Punishment for kidnapping. Jail up to 7 years and fine.|BNS 137
364A|Kidnapping for ransom|Kidnapping and threatening harm to get money or force an act.|BNS 140
375|Rape|Defines rape.|BNS 63
376|Punishment for rape|Rigorous jail of at least 10 years, up to life, and fine.|BNS 64
378|Theft|Defines theft: dishonestly taking movable property without consent.|BNS 303
379|Punishment for theft|Jail up to 3 years, fine, or both.|BNS 303
380|Theft in a house|Theft from a building used as a home or to keep property. Jail up to 7 years.|BNS 305
384|Extortion|Punishment for getting property by putting someone in fear.|BNS 308
392|Robbery|Punishment for robbery: jail up to 10 years and fine.|BNS 309
395|Dacoity|Punishment for robbery by five or more people.|BNS 310
406|Criminal breach of trust|Punishment for dishonestly misusing property entrusted to you.|BNS 316
409|Breach of trust by public servant or agent|The same offence by a public servant, banker or agent. Can be up to life.|BNS 316
411|Receiving stolen property|Keeping property knowing it is stolen.|BNS 317
415|Cheating|Defines cheating by deception.|BNS 318
420|Cheating and getting property|Cheating a person into handing over property or a valuable paper. Jail up to 7 years and fine.|BNS 318
425|Mischief|Deliberately damaging property.|BNS 324
441|Criminal trespass|Entering property to commit an offence, or to insult or annoy the person there.|BNS 329
447|Punishment for trespass|Jail up to 3 months, fine, or both.|BNS 329
463|Forgery|Making a false document to cheat or harm.|BNS 336
467|Forging a valuable document|Forgery of a will, property paper or security. Can be up to life.|BNS 338
468|Forgery for cheating|Forging a document in order to cheat. Jail up to 7 years.|BNS 336
471|Using a forged document|Using a forged paper as genuine.|BNS 340
494|Bigamy|Marrying again while the husband or wife is alive.|BNS 82
498A|Cruelty by husband or relatives|Cruelty to a married woman by her husband or his family. Jail up to 3 years and fine.|BNS 85
499|Defamation|Harming someone's reputation by words or publication, with exceptions.|BNS 356
500|Punishment for defamation|Simple jail up to 2 years, fine, or both.|BNS 356
504|Insult to provoke|Insulting someone to make them break the peace.|BNS 352
506|Criminal intimidation|Punishment for threatening a person.|BNS 351
509|Insulting a woman's modesty|Words or gestures meant to insult a woman.|BNS 79
511|Attempt to commit an offence|Punishment for trying to commit a crime where no other section covers the attempt.|BNS 62` },
  { id: "BNSS", name: "Bharatiya Nagarik Suraksha Sanhita, 2023", note: "Criminal procedure from 1 July 2024", list: `
35|Arrest without warrant|Says when police may arrest without a warrant, and when they should only give a notice to appear.|CrPC 41, 41A
47|Right to know why you are arrested|Police must tell an arrested person the reasons, and about bail where the offence allows it.|CrPC 50
58|Not more than 24 hours|An arrested person cannot be kept by police over 24 hours without a Magistrate's order.|CrPC 57
126|Security for keeping peace|A Magistrate can make a person give a bond not to disturb the peace.|CrPC 107
144|Maintenance|A wife, children or parents who cannot support themselves can ask for monthly money.|CrPC 125
163|Urgent orders to prevent danger|A Magistrate can quickly ban gatherings or acts that may cause harm or riot.|CrPC 144
164|Land or water dispute|If a dispute over land or water may break the peace, the Magistrate decides who is in possession.|CrPC 145
173|FIR|Police must record information about a serious (cognizable) offence. You get a free copy.|CrPC 154
175|Police investigation and Magistrate's order|Police can investigate serious offences, and a Magistrate can order an investigation.|CrPC 156
180|Statement to police|Police can question witnesses and write down what they say.|CrPC 161
183|Statement before Magistrate|A statement or confession recorded by a Magistrate.|CrPC 164
187|Custody during investigation|Limits how long a person can be held, and gives a right to bail if the chargesheet is late.|CrPC 167
193|Police report (chargesheet)|The report police file in court when investigation ends.|CrPC 173
210|Court takes up the case|Says how a Magistrate can start dealing with an offence.|CrPC 190
223|Private complaint|The Magistrate hears the person who filed a complaint; the accused gets a chance to be heard first.|CrPC 200
250|Discharge in Sessions case|The accused can ask to be let go before trial if there is not enough to proceed.|CrPC 227
351|Questioning the accused|The court asks the accused to explain the evidence against them.|CrPC 313
358|Adding another accused|The court can bring in a person who appears from evidence to be involved.|CrPC 319
359|Compromise of offences|Some offences can be settled between the parties.|CrPC 320
415|Appeal against conviction|Says to which court a convicted person can appeal.|CrPC 374
478|Bail for bailable offences|Bail is a right for these offences.|CrPC 436
480|Bail for non-bailable offences|The court may grant bail, depending on the case.|CrPC 437
482|Anticipatory bail|You can ask for bail before arrest if you fear arrest.|CrPC 438
483|Bail from Sessions Court or High Court|These courts have wider power to grant or cancel bail.|CrPC 439
528|High Court's inherent powers|The High Court can stop misuse of the court process, for example by quashing a case.|CrPC 482` },
  { id: "CrPC", name: "Code of Criminal Procedure, 1973", note: "Old procedure. Some older cases still follow it", list: `
41|Arrest without warrant|When police may arrest without a warrant.|BNSS 35
57|Not more than 24 hours|Police cannot hold a person over 24 hours without a Magistrate.|BNSS 58
125|Maintenance|Monthly money for a wife, children or parents who cannot support themselves.|BNSS 144
144|Urgent orders|Orders to prevent danger, riot or nuisance, including bans on gathering.|BNSS 163
145|Land or water dispute|Magistrate decides possession where a dispute may break the peace.|BNSS 164
154|FIR|Recording information about a serious offence.|BNSS 173
156|Police power to investigate|Includes a Magistrate's power to order investigation.|BNSS 175
161|Statement to police|Police examination of witnesses.|BNSS 180
164|Statement before Magistrate|Recording of confessions and statements.|BNSS 183
167|Remand and default bail|Custody during investigation and bail if the chargesheet is late.|BNSS 187
173|Chargesheet|Police report after investigation.|BNSS 193
200|Private complaint|Magistrate examines the person complaining.|BNSS 223
227|Discharge|Letting the accused go before trial in a Sessions case.|BNSS 250
313|Questioning the accused|Chance to explain the evidence.|BNSS 351
319|Adding another accused|Court can proceed against others found involved.|BNSS 358
320|Compounding|Offences that can be settled.|BNSS 359
436|Bail in bailable offences|Bail as a right.|BNSS 478
437|Bail in non-bailable offences|Bail at the court's discretion.|BNSS 480
438|Anticipatory bail|Bail before arrest.|BNSS 482
439|High Court and Sessions bail|Special powers to grant bail.|BNSS 483
482|Inherent powers of High Court|Power to quash and to prevent abuse of process.|BNSS 528` },
  { id: "Constitution", name: "Constitution of India", note: "Numbers here are Articles", list: `
14|Equality before law|Everyone is equal before the law and gets equal protection of it.
15|No discrimination|The State cannot discriminate only on religion, race, caste, sex or place of birth.
16|Equal chance in government jobs|Equal opportunity in public employment, with allowed reservations.
17|Untouchability abolished|Practising untouchability is forbidden and punishable.
19|Basic freedoms|Citizens' freedom of speech, assembly, association, movement, residence and work, with reasonable limits.
20|Protection in criminal cases|No punishment under a later law, no double punishment, and no forcing someone to be a witness against themselves.
21|Life and personal liberty|No one loses life or freedom except by a fair legal procedure.
21A|Right to education|Free and compulsory education for children aged 6 to 14.
22|Rights on arrest|Right to know the grounds, to see a lawyer, and to be produced before a Magistrate within 24 hours.
23|No forced labour|Human trafficking and forced labour are banned.
24|No child labour in dangerous work|Children under 14 cannot work in factories, mines or other hazardous work.
25|Freedom of religion|Freedom to follow and practise religion, subject to order, morality and health.
32|Go to the Supreme Court|You can approach the Supreme Court directly if a fundamental right is broken.
39A|Free legal aid|The State should give free legal help so that nobody is denied justice for being poor.
44|Uniform civil code|A goal that all citizens have one civil code.
51A|Fundamental duties|Duties of every citizen, such as respecting the Constitution and protecting the environment.
136|Special leave to appeal|The Supreme Court may agree to hear an appeal from almost any court or tribunal.
141|Supreme Court law binds all|The law declared by the Supreme Court applies to every court in India.
142|Complete justice|The Supreme Court can pass any order needed to do complete justice.
226|High Court writs|You can ask a High Court to protect your rights or correct a public authority.
227|High Court supervision|The High Court watches over lower courts and tribunals in its area.
300A|Right to property|No one can be deprived of property except by authority of law.` },
  { id: "CPC", name: "Code of Civil Procedure, 1908", note: "How civil cases run. \"O\" means Order and \"R\" means Rule", list: `
9|Which cases civil courts hear|Civil courts can try all civil disputes unless a law says otherwise.
10|Stay of a second suit|If the same matter between the same parties is already pending, the later suit waits.
11|Res judicata|A matter finally decided by a court cannot be fought again between the same parties.
26|Starting a suit|A suit begins by filing a plaint.
34|Interest on money decree|The court can add interest to the money awarded.
35|Costs|The court decides who pays the costs of the case.
80|Notice before suing government|A written notice, usually two months before, is needed to sue the government or a public officer.
89|Settlement outside court|The court can send parties to arbitration, mediation or Lok Adalat.
96|First appeal|Appeal against the original decree.
100|Second appeal|Appeal to the High Court only on an important question of law.
114|Review|Asking the same court to look again at its decision in limited cases.
115|Revision|The High Court can correct a lower court's mistake about its power to decide.
151|Inherent powers|The court can pass orders needed for justice or to stop misuse of process.
O6 R17|Changing pleadings|Asking permission to amend the plaint or written statement.
O7 R11|Rejection of plaint|The plaint can be thrown out early, for example if it shows no cause or is barred by law.
O8 R1|Written statement time limit|The defendant should reply within 30 days of summons, extendable up to 90 days in ordinary suits.
O9 R13|Setting aside ex parte decree|Asking to cancel a decree passed in your absence, with good reason.
O21|Execution of decree|How a winning party gets the decree actually carried out.
O39 R1|Temporary injunction|A court order to protect the property or stop an act while the case is pending.
O47|Review procedure|When and how a review can be asked.` },
  { id: "Evidence", name: "Bharatiya Sakshya Adhiniyam, 2023", note: "Law of evidence from 1 July 2024", list: `
15|Admission|A statement that accepts a fact against your own interest.|Evidence Act 17
22|Confession under pressure|A confession obtained by threat, promise or coercion cannot be used.|Evidence Act 24
23|Confession to police|A confession to a police officer is generally not proof; only a discovery made from it may be used.|Evidence Act 25, 26, 27
26|Statement of a person who cannot testify|Includes a dying declaration.|Evidence Act 32
39|Expert opinion|Courts may take the opinion of experts, such as on handwriting or medicine.|Evidence Act 45
63|Electronic records|Says how computer and phone records can be proved, with a certificate.|Evidence Act 65B
104|Burden of proof|Whoever asks the court to believe a fact must prove it.|Evidence Act 101
109|Fact within special knowledge|A person must prove what only they would know.|Evidence Act 106
118|Presumption in dowry death|The court presumes dowry death when the conditions are shown.|Evidence Act 113B
119|Court may presume|The court can draw natural conclusions from common experience.|Evidence Act 114
124|Who can testify|Anyone who can understand questions and answer sensibly.|Evidence Act 118
142|Order of examination|Witnesses are examined, then cross-examined, then re-examined.|Evidence Act 137` },
  { id: "NI Act", name: "Negotiable Instruments Act, 1881", note: "Cheques", list: `
138|Cheque bounce|A bounced cheque given for a debt can be punished if money is not paid within 15 days of a written notice.
139|Presumption for the holder|The court presumes the cheque was given for a debt unless the giver shows otherwise.
141|Company cheques|People in charge of the company can also be liable.
142|Time to file|The complaint is generally due within one month after the 15-day payment period ends.
143A|Interim money|The court can order the accused to pay up to 20% while the case is going on.
148|Deposit on appeal|A convicted person appealing may be asked to deposit at least 20% of the fine or compensation.` },
  { id: "Property", name: "Transfer of Property, Registration and Succession", note: "Land, houses and inheritance", list: `
TPA 52|Lis pendens|Property in a pending case cannot be dealt with to hurt the other side's rights.
TPA 53A|Part performance|A buyer in possession under a written agreement has some protection.
TPA 54|Sale|Transfer of ownership for a price. Immovable property worth ₹100 or more needs a registered deed.
TPA 58|Mortgage|Giving an interest in property as security for a loan.
TPA 105|Lease|Giving the right to use property for time, for rent or a price.
TPA 106|Notice to end a lease|How much notice is needed to end a lease where there is no contract term.
TPA 122|Gift|Giving property freely; it must be accepted. Immovable property needs a registered deed.
Registration 17|Must be registered|Lists documents that must be registered, such as most sale deeds and gifts of land.
Registration 49|Unregistered documents|A document that had to be registered but was not generally cannot prove the transfer.
HSA 6|Daughters' equal share|A daughter is a coparcener by birth with the same rights as a son in joint family property.
HSA 8|Heirs of a Hindu man|Says who inherits first when a Hindu man dies without a will.
HSA 14|Woman's property is her own|Property a Hindu woman holds is generally hers fully.` },
  { id: "Family", name: "Marriage, violence and dowry laws", note: "HMA is the Hindu Marriage Act; DV is the Domestic Violence Act", list: `
HMA 5|Conditions of marriage|Age, mental fitness and no living spouse, among others.
HMA 9|Restitution of conjugal rights|Asking the court to direct a spouse who left without good reason to return.
HMA 11|Void marriage|A marriage that is invalid from the start.
HMA 12|Voidable marriage|A marriage the court can cancel, for example for fraud.
HMA 13|Divorce|Grounds such as cruelty, desertion for two years or adultery.
HMA 13B|Divorce by mutual consent|Both agree to end the marriage after living apart for a year or more.
HMA 24|Money during the case|Maintenance and legal expenses while the case is pending.
HMA 25|Permanent alimony|Support ordered at or after the final decision.
HMA 26|Children|Orders about custody, support and education.
DV 3|What is domestic violence|Includes physical, sexual, verbal, emotional and money abuse.
DV 12|Apply to a Magistrate|A woman can apply for protection and relief.
DV 18|Protection order|Stops the abuser from harming or contacting her.
DV 19|Residence order|Protects her right to stay in the shared home.
DV 20|Money relief|Payment for expenses, loss and maintenance.
Dowry 3|Giving or taking dowry|Punishable with at least 5 years' jail and a fine.
Dowry 4|Demanding dowry|Punishable with 6 months to 2 years' jail and fine.` },
  { id: "Civil", name: "Contract, limitation and specific relief", note: "Agreements, time limits and court remedies", list: `
Contract 10|A valid contract|Needs free consent, capable parties, lawful payment and a lawful object.
Contract 11|Who can contract|Adults of sound mind who are not barred by law.
Contract 23|Unlawful object|An agreement for an illegal or harmful purpose is void.
Contract 73|Damages for breach|The loss caused by breaking a contract can be claimed.
Contract 74|Agreed penalty|Only reasonable compensation is given, not more than the sum named.
Limitation 3|Late cases are dismissed|A case filed after the time limit is dismissed, even if nobody objects.
Limitation 5|Excusing delay|Delay in appeals and applications can be excused for good reason. It does not apply to suits.
Limitation 18|Acknowledgment|A signed written admission of a debt starts the time limit again.
SRA 5|Recovering property|The person entitled to immovable property can get it back through a civil suit.
SRA 6|Dispossessed without consent|A person thrown out without legal process can sue within 6 months to get back possession.
SRA 34|Declaration|Asking the court to declare your legal right or status.
SRA 38|Permanent injunction|A final order stopping someone from doing something.` },
  { id: "Other", name: "Other common laws", note: "Consumer, road, online, information and special laws", list: `
Consumer 35|Consumer complaint|How to complain to the District Commission about defective goods or poor service.
MVA 166|Accident compensation|Claim for injury or death in a road accident before the Claims Tribunal.
MVA 185|Drunk driving|Driving with too much alcohol or under drugs is punishable.
IT 43|Damage to computer systems|Compensation for access or damage without permission.
IT 66|Computer offences|Dishonestly or fraudulently doing the acts in section 43.
IT 66C|Identity theft|Using another person's password, signature or identity dishonestly.
IT 66D|Online cheating by impersonation|Cheating by pretending to be someone else through a device.
IT 67|Obscene material online|Publishing or sending obscene material electronically.
RTI 6|Ask for information|How to file a Right to Information request.
RTI 7|Time to reply|Usually 30 days, and 48 hours where life or liberty is at risk.
RTI 19|Appeal|What to do if information is refused or not given.
Arbitration 8|Court sends to arbitration|If there is an arbitration clause, the court refers the dispute.
Arbitration 9|Interim protection|The court can give urgent protection around arbitration.
Arbitration 11|Appointing an arbitrator|Court help when parties cannot agree on an arbitrator.
Arbitration 34|Challenge an award|Limited grounds to set aside an arbitration award, with a strict time limit.
POCSO 4|Penetrative sexual assault on a child|Heavy punishment. The law protects everyone under 18.
POCSO 8|Sexual assault on a child|Punishment for sexual touching of a child.
POCSO 19|Duty to report|Anyone who knows of such an offence must report it.
NDPS 37|Strict bail for drug cases|Bail is very hard in commercial-quantity drug cases.
PC Act 7|Bribe taken by a public servant|A public servant taking an undue advantage is punishable.
SC/ST Act 3|Atrocities|Punishment for listed acts against members of Scheduled Castes and Tribes.` },
];
